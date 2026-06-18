import express from 'express';
import { rooms } from '../store.js';

const router = express.Router();

// Exemple de route pour obtenir la liste des jeux disponibles
router.get('/games', (req, res) => {
  res.json({
    games: [
      { id: 'undercover', name: 'Undercover' },
      { id: 'mime', name: 'Mime & Tabou' },
      { id: 'codenames', name: 'Codenames' }
    ]
  });
});

// Récupérer la liste des rooms disponibles
router.get('/rooms', (req, res) => {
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
  res.json({ rooms: availableRooms });
});

// Générer un code de room aléatoire
router.post('/rooms/create', (req, res) => {
  const { gameType } = req.body || {};
  const roomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
  rooms.set(roomCode, {
    gameType: gameType || 'hub',
    players: [],
    state: 'lobby'
  });
  res.json({ roomCode });
});

export default router;
