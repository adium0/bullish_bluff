import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { GameService } from './services/gameService';
import { ClientToServerEvents, ServerToClientEvents } from './types';

dotenv.config();

const app = express();
const server = createServer(app);
const io = new Server<ClientToServerEvents, ServerToClientEvents>(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000"
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

app.use(express.json());

// Initialize game service
const gameService = new GameService(io);

// REST API Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/games', (req, res) => {
  const waitingGames = gameService.getWaitingGames();
  res.json(waitingGames);
});

app.post('/api/games', (req, res) => {
  const { buyIn, maxPlayers = 6 } = req.body;
  
  if (!buyIn || buyIn <= 0) {
    return res.status(400).json({ error: 'Invalid buy-in amount' });
  }

  const game = gameService.createGame(buyIn, maxPlayers);
  res.json(game);
});

app.get('/api/games/:gameId', (req, res) => {
  const { gameId } = req.params;
  const game = gameService.getGame(gameId);
  
  if (!game) {
    return res.status(404).json({ error: 'Game not found' });
  }
  
  res.json(game);
});

app.post('/api/games/:gameId/start', (req, res) => {
  const { gameId } = req.params;
  const success = gameService.startGame(gameId);
  
  if (!success) {
    return res.status(400).json({ error: 'Cannot start game' });
  }
  
  res.json({ success: true });
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);

  // Join game
  socket.on('joinGame', (data) => {
    const { gameId, wallet } = data;
    const success = gameService.joinGame(socket, gameId, wallet);
    
    if (success) {
      socket.join(gameId);
    }
  });

  // Create game
  socket.on('createGame', (data) => {
    const { buyIn, maxPlayers } = data;
    const game = gameService.createGame(buyIn, maxPlayers);
    socket.emit('gameCreated', { game });
  });

  // Play cards
  socket.on('playCards', (data) => {
    const { cards, claimedRank } = data;
    gameService.playCards(socket, cards, claimedRank);
  });

  // Call bluff
  socket.on('callBluff', (data) => {
    const { targetPlayerId } = data;
    gameService.callBluff(socket, targetPlayerId);
  });

  // Pass turn
  socket.on('pass', () => {
    gameService.pass(socket);
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
    gameService.handleDisconnect(socket);
  });
});

// Error handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log(`🚀 Bluff Game Backend running on port ${PORT}`);
  console.log(`📡 Socket.IO server ready`);
  console.log(`🌐 CORS enabled for: ${process.env.FRONTEND_URL || "http://localhost:3000"}`);
});
