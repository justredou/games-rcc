import React, { useState, useEffect, createContext, useContext } from 'react';
import { io } from 'socket.io-client';
import { Users, LogIn, Plus } from 'lucide-react';
import { C, FONT, Btn } from '../shared/UI.jsx';

export const SocketContext = createContext(null);

export function useSocket() {
  return useContext(SocketContext);
}

export function MultiplayerProvider({ children }) {
  const [socket, setSocket] = useState(null);
  const [room, setRoom] = useState(null);
  const [players, setPlayers] = useState([]);
  const [username, setUsername] = useState("");

  useEffect(() => {
    const newSocket = io();
    setSocket(newSocket);

    // Auto-reconnect
    newSocket.on('connect', () => {
      const saved = localStorage.getItem('fete_session');
      if (saved) {
        try {
          const { room: savedRoom, username: savedUser } = JSON.parse(saved);
          if (savedRoom && savedUser) {
            newSocket.emit('rejoin_room', { room: savedRoom, username: savedUser });
          }
        } catch(e) {}
      }
    });

    return () => newSocket.close();
  }, []);

  useEffect(() => {
    if (!socket) return;
    
    socket.on('room_update', (data) => {
      if (data.roomCode) setRoom(data.roomCode);
      if (data.players) setPlayers(data.players);
      
      if (data.gameType) {
        window.dispatchEvent(new CustomEvent('game_changed', { detail: data.gameType }));
      }
    });

    socket.on('joined', (playerData) => {
      setUsername(playerData.username);
    });

    socket.on('game_action_received', (action) => {
      window.dispatchEvent(new CustomEvent('remote_action', { detail: action }));
    });

    socket.on('error', (err) => {
      alert(err.message);
      setRoom(null);
      localStorage.removeItem('fete_session');
    });

    return () => {
      socket.off('room_update');
      socket.off('game_action_received');
      socket.off('error');
      socket.off('joined');
    };
  }, [socket, room]);

  const createRoom = async (name, gameType = 'hub') => {
    try {
      const res = await fetch('/api/rooms/create', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameType })
      });
      const data = await res.json();
      joinRoom(data.roomCode, name, gameType);
    } catch (err) {
      console.error(err);
    }
  };

  const joinRoom = (code, name, gameType = 'hub') => {
    if (!socket) return;
    const upperCode = code.toUpperCase();
    setUsername(name);
    setRoom(upperCode);
    localStorage.setItem('fete_session', JSON.stringify({ room: upperCode, username: name }));
    socket.emit('join_room', { room: upperCode, username: name, gameType });
  };

  const setGameForRoom = (gameId) => {
    if (socket && room) {
      socket.emit('game_action', { room, action: { type: 'SET_GAME', gameId } });
    }
  };

  return (
    <SocketContext.Provider value={{ socket, room, players, username, createRoom, joinRoom, setGameForRoom }}>
      {children}
    </SocketContext.Provider>
  );
}

export function Lobby({ onStart }) {
  const { room, players, createRoom, joinRoom, socket } = useSocket();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [selectedGame, setSelectedGame] = useState('hub');
  const [availableRooms, setAvailableRooms] = useState([]);

  useEffect(() => {
    fetch('/api/rooms')
      .then(res => res.json())
      .then(data => setAvailableRooms(data.rooms || []))
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (!socket) return;
    const handleRoomsList = (list) => {
      setAvailableRooms(list);
    };
    socket.on('rooms_list_update', handleRoomsList);
    return () => socket.off('rooms_list_update', handleRoomsList);
  }, [socket]);

  const handleCreate = () => {
    if (!name.trim()) return alert("Saisis ton pseudo d'abord !");
    createRoom(name, selectedGame);
  };

  const handleJoin = (roomCode, gameType) => {
    const codeToJoin = roomCode || code;
    if (!name.trim()) return alert("Saisis ton pseudo d'abord !");
    if (!codeToJoin.trim()) return;
    joinRoom(codeToJoin, name, gameType || selectedGame);
  };

  if (room) {
    return (
      <div className="slideUp" style={{ textAlign: "center", width: "100%", maxWidth: 400, margin: "0 auto", color: C.ink, fontFamily: FONT }}>
        <h2 style={{ fontSize: 32, fontWeight: 800 }}>Room: <span style={{ color: C.amber }}>{room}</span></h2>
        <div style={{ background: C.card, borderRadius: 20, padding: 20, marginTop: 20, border: `2px solid ${C.cardEdge}` }}>
          <h3 style={{ margin: 0, marginBottom: 15, color: C.sub }}>Joueurs ({players.length})</h3>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 10 }}>
            {players.map((p, i) => (
              <li key={i} style={{ padding: 12, background: `${C.cyan}22`, borderRadius: 12, display: "flex", justifyContent: "space-between" }}>
                <span>{p.username}</span>
                {p.isHost && <span style={{ color: C.lime, fontSize: 12, fontWeight: "bold" }}>HôTE</span>}
              </li>
            ))}
          </ul>
        </div>
        <Btn onClick={onStart} style={{ marginTop: 20, background: C.lime, color: "#000" }}>
          Aller aux jeux
        </Btn>
      </div>
    );
  }

  return (
    <div className="slideUp" style={{ width: "100%", maxWidth: 400, margin: "0 auto", color: C.ink, fontFamily: FONT }}>
      <h2 style={{ textAlign: "center", fontSize: 32, fontWeight: 800 }}>Multijoueur</h2>
      
      <div style={{ background: C.card, borderRadius: 20, padding: 20, marginTop: 20, border: `2px solid ${C.cardEdge}` }}>
        <input 
          placeholder="Ton pseudo" 
          value={name} 
          onChange={e => setName(e.target.value)}
          style={{ width: "100%", padding: 14, borderRadius: 12, border: "none", marginBottom: 15, fontSize: 16 }}
        />
        
        <select 
          value={selectedGame}
          onChange={e => setSelectedGame(e.target.value)}
          style={{ width: "100%", padding: 14, borderRadius: 12, border: `1.5px solid ${C.cardEdge}`, marginBottom: 15, fontSize: 16, background: C.bg2, color: C.ink }}
        >
          <option value="hub">Hub (Choisir le jeu plus tard)</option>
          <option value="undercover">Undercover</option>
          <option value="mime">Mime & Tabou</option>
          <option value="codenames">Codenames</option>
        </select>
        
        <Btn onClick={handleCreate} color={C.pink}>
          <Plus size={20} /> Créer une room
        </Btn>
        
        <div style={{ textAlign: "center", margin: "15px 0", color: C.sub }}>ou</div>
        
        <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
          <input 
            placeholder="Code de la room" 
            value={code} 
            onChange={e => setCode(e.target.value)}
            style={{ flex: 1, padding: 14, borderRadius: 12, border: "none", fontSize: 16 }}
          />
          <button 
            onClick={() => handleJoin()}
            style={{ padding: "0 20px", borderRadius: 12, background: C.cyan, color: "#000", border: "none", fontWeight: "bold", cursor: "pointer" }}
          >
            <LogIn size={20} />
          </button>
        </div>

        {/* Display Available Rooms */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <h3 style={{ margin: 0, fontSize: 16, color: C.sub }}>Rooms disponibles</h3>
        </div>
        
        {availableRooms.length === 0 ? (
          <div style={{ textAlign: "center", padding: 10, color: C.sub, fontSize: 14, fontStyle: "italic" }}>
            Aucune room pour le moment.
          </div>
        ) : (
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 10 }}>
            {availableRooms.map((r, i) => (
              <li 
                key={i} 
                onClick={() => handleJoin(r.roomCode, r.gameType)}
                className="tap"
                style={{ padding: 14, background: `${C.cyan}11`, borderRadius: 12, display: "flex", flexDirection: "column", gap: 6, cursor: "pointer", border: `1px solid ${C.cyan}44` }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontWeight: "bold", color: C.ink, fontSize: 16 }}>
                    {r.roomCode} 
                    <span style={{fontSize: 12, color: r.state === 'lobby' ? C.lime : C.pink, marginLeft: 8, textTransform: 'uppercase', padding: '2px 6px', background: `${C.card}88`, borderRadius: 4}}>
                      {r.state === 'lobby' ? 'Attente' : 'En jeu'}
                    </span>
                  </span>
                  <span style={{ color: C.cyan, fontSize: 14, fontWeight: "bold" }}>{r.playersCount} <Users size={14} style={{verticalAlign: 'middle', marginLeft: 2}}/></span>
                </div>
                {r.players && r.players.length > 0 && (
                  <div style={{ color: C.sub, fontSize: 13, lineHeight: 1.4 }}>
                    <span style={{opacity: 0.7}}>Jeu : {r.gameType}</span><br/>
                    <span style={{opacity: 0.9}}>Joueurs : {r.players.join(', ')}</span>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
