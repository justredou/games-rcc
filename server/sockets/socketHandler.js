import { rooms } from '../store.js';

function broadcastRoomsList(io) {
  const availableRooms = [];
  for (const [code, data] of rooms.entries()) {
    availableRooms.push({
      roomCode: code,
      playersCount: data.players.length,
      players: data.players.map(p => p.username),
      state: data.state || 'lobby',
      gameType: data.gameType || 'hub'
    });
  }
  io.emit('rooms_list_update', availableRooms);
}

export default function setupSockets(io) {
  io.on('connection', (socket) => {
    console.log(`Nouvelle connexion: ${socket.id}`);

    // Reconnexion (lors d'un refresh)
    socket.on('rejoin_room', ({ room, username }) => {
      if (!rooms.has(room)) return;
      const roomData = rooms.get(room);
      
      const existingPlayerIndex = roomData.players.findIndex(p => p.username === username);
      if (existingPlayerIndex !== -1) {
        // Mettre à jour l'ID du socket pour ce joueur
        roomData.players[existingPlayerIndex].id = socket.id;
        socket.join(room);
        console.log(`Joueur ${username} (${socket.id}) s'est reconnecté à la room ${room}`);
        
        io.to(room).emit('room_update', { ...roomData, roomCode: room });
        socket.emit('joined', roomData.players[existingPlayerIndex]);
        broadcastRoomsList(io);
      }
    });

    // Rejoindre une room (pour un jeu spécifique)
    socket.on('join_room', ({ room, username, gameType }) => {
      if (!username || username.trim() === '') {
        socket.emit('error', { message: 'Pseudo invalide.' });
        return;
      }

      if (!rooms.has(room)) {
        rooms.set(room, {
          gameType,
          players: [],
          state: 'lobby'
        });
      }

      const roomData = rooms.get(room);

      const existingPlayerIndex = roomData.players.findIndex(p => p.username === username);
      if (existingPlayerIndex !== -1) {
        // Tentative de rejoindre avec un pseudo déjà pris : si c'est le même joueur (refresh), on permet la reconnexion
        // Mais théoriquement 'rejoin_room' gère le refresh. On bloque ici pour éviter les doublons accidentels.
        socket.emit('error', { message: 'Ce pseudo est déjà utilisé dans cette room.' });
        return;
      }

      socket.join(room);
      console.log(`Joueur ${username} (${socket.id}) a rejoint la room ${room} pour jouer à ${gameType}`);

      const newPlayer = { id: socket.id, username, isHost: roomData.players.length === 0 };
      roomData.players.push(newPlayer);

      // Notifier tout le monde dans la room
      io.to(room).emit('room_update', { ...roomData, roomCode: room });
      
      // Notifier le joueur qui vient de rejoindre
      socket.emit('joined', newPlayer);
      
      // Mettre à jour la liste publique des rooms
      broadcastRoomsList(io);
    });

    // Envoyer une action de jeu
    socket.on('game_action', ({ room, action }) => {
      if (action.type === 'SET_GAME') {
        const roomData = rooms.get(room);
        if (roomData) {
          roomData.gameType = action.gameId;
          // Notifie tout le monde du changement de jeu
          io.to(room).emit('room_update', { ...roomData, roomCode: room });
          broadcastRoomsList(io);
        }
      }
      // Diffuser l'action aux autres joueurs de la room
      socket.to(room).emit('game_action_received', action);
    });

    // Déconnexion
    socket.on('disconnect', () => {
      console.log(`Déconnexion: ${socket.id}`);
      let roomChanged = false;
      // Trouver les rooms auxquelles le joueur appartenait et le retirer
      for (const [roomCode, roomData] of rooms.entries()) {
        const index = roomData.players.findIndex(p => p.id === socket.id);
        if (index !== -1) {
          roomData.players.splice(index, 1);
          if (roomData.players.length === 0) {
            rooms.delete(roomCode); // Supprimer la room si vide
          } else {
            // Assigner un nouvel hôte si nécessaire
            if (!roomData.players.some(p => p.isHost)) {
              roomData.players[0].isHost = true;
            }
            io.to(roomCode).emit('room_update', { ...roomData, roomCode });
          }
          roomChanged = true;
        }
      }
      
      if (roomChanged) {
        broadcastRoomsList(io);
      }
    });
  });
}
