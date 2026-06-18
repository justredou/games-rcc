import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

import gameRoutes from './routes/gameRoutes.js';
import setupSockets from './sockets/socketHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*', // Adjust this for production
    methods: ['GET', 'POST']
  }
});

app.use(cors());
app.use(express.json());

// API Routes
app.use('/api', gameRoutes);

// Socket.io Setup
setupSockets(io);

// Serve static Vite build files in production (if running directly from build)
// You can build your frontend with 'npm run build' and the dist folder will be served
app.use(express.static(path.join(__dirname, '../dist')));

// Fallback to Vite index.html for SPA routing
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(__dirname, '../dist/index.html'));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});
