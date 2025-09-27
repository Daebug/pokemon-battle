import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';
import { networkInterfaces } from 'os';

// Initialize Express app
const app = express();
const httpServer = createServer(app);

// Set up Socket.IO with CORS enabled
const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  },
  pingTimeout: 60000, // Increase ping timeout to handle slow connections
  pingInterval: 25000, // Decrease ping interval to check connection more frequently
});

// Get current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Add JSON parsing middleware for API routes (replacing JSON Server)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Middleware to set proper MIME types
const setMimeType = (req, res, next) => {
  const url = req.url;
  let mimeType = null;

  if (url.endsWith('.js') || url.endsWith('.mjs')) {
    mimeType = 'application/javascript; charset=utf-8';
    res.setHeader('Content-Type', mimeType);
  } else if (url.endsWith('.css')) {
    mimeType = 'text/css; charset=utf-8';
    res.setHeader('Content-Type', mimeType);
  } else if (url.endsWith('.svg')) {
    mimeType = 'image/svg+xml';
    res.setHeader('Content-Type', mimeType);
  } else if (url.endsWith('.html')) {
    mimeType = 'text/html; charset=utf-8';
    res.setHeader('Content-Type', mimeType);
  } else if (url.endsWith('.json')) {
    mimeType = 'application/json; charset=utf-8';
    res.setHeader('Content-Type', mimeType);
  }

  if (mimeType) {
    console.log(`Serving ${url} with MIME type: ${mimeType}`);
  }

  next();
};

// Simple API endpoints for health checks
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    server: 'pokemon-battle-server'
  });
});

app.get('/api/sessions/count', (req, res) => {
  res.json({
    activeSessions: activeSessions.size,
    timestamp: new Date().toISOString()
  });
});

// Apply MIME type middleware for all requests
app.use(setMimeType);

// Serve static files from the dist directory in production
if (fs.existsSync(path.join(__dirname, 'dist'))) {
  // Enhanced static file serving with proper MIME types
  app.use(express.static(path.join(__dirname, 'dist'), {
    setHeaders: (res, filePath) => {
      // Force correct MIME type for JavaScript files
      if (filePath.endsWith('.js') || filePath.endsWith('.mjs')) {
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.setHeader('Cache-Control', 'public, max-age=31536000');
        console.log(`Serving JS file: ${filePath} with MIME type: application/javascript`);
      } else if (filePath.endsWith('.css')) {
        res.setHeader('Content-Type', 'text/css; charset=utf-8');
        res.setHeader('Cache-Control', 'public, max-age=31536000');
      } else if (filePath.endsWith('.svg')) {
        res.setHeader('Content-Type', 'image/svg+xml');
        res.setHeader('Cache-Control', 'public, max-age=31536000');
      } else if (filePath.endsWith('.html')) {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
      } else if (filePath.endsWith('.png')) {
        res.setHeader('Content-Type', 'image/png');
        res.setHeader('Cache-Control', 'public, max-age=31536000');
      } else if (filePath.endsWith('.jpg') || filePath.endsWith('.jpeg')) {
        res.setHeader('Content-Type', 'image/jpeg');
        res.setHeader('Cache-Control', 'public, max-age=31536000');
      }
    }
  }));

  // Serve index.html for all non-asset routes (SPA fallback)
  app.get('*', (req, res) => {
    // Only serve index.html for non-asset routes
    if (!req.path.startsWith('/assets/') && !req.path.includes('.')) {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    } else {
      // Let express.static handle asset files
      res.status(404).send('File not found');
    }
  });
}

// Track active game sessions
const activeSessions = new Map();

// Session cleanup task
const cleanupInactiveSessions = () => {
  const now = Date.now();
  
  // Check each session
  for (const [sessionId, session] of activeSessions.entries()) {
    // Sessions older than 2 hours will be removed
    const sessionAge = now - new Date(session.createdAt).getTime();
    const twoHoursInMs = 2 * 60 * 60 * 1000;
    
    if (sessionAge > twoHoursInMs) {
      console.log(`Cleaning up inactive session: ${sessionId} (age: ${sessionAge / 1000 / 60} minutes)`);
      activeSessions.delete(sessionId);
      continue;
    }
    
    // Check for abandoned sessions (battle started but no activity for 30 minutes)
    if (session.battleStarted && session.lastActivity) {
      const inactiveTime = now - session.lastActivity;
      const thirtyMinutesInMs = 30 * 60 * 1000;
      
      if (inactiveTime > thirtyMinutesInMs) {
        console.log(`Cleaning up abandoned battle session: ${sessionId} (inactive for: ${inactiveTime / 1000 / 60} minutes)`);
        activeSessions.delete(sessionId);
      }
    }
  }
};

// Run session cleanup every 15 minutes
setInterval(cleanupInactiveSessions, 15 * 60 * 1000);

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log(`New connection: ${socket.id}`);

  // Keep track of sessions this socket is participating in
  const joinedSessions = new Set();
  
  // Helper to update session last activity timestamp
  const updateSessionActivity = (sessionId) => {
    const session = activeSessions.get(sessionId);
    if (session) {
      session.lastActivity = Date.now();
      activeSessions.set(sessionId, session);
    }
  };
  
  // Host creates a new game
  socket.on('create_game', (userData) => {
    try {
      if (!userData || !userData.name) {
        socket.emit('error', { message: 'Invalid user data' });
        return;
      }

      const sessionId = `session-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
      
      // Create session data
      const sessionData = {
        id: sessionId,
        host: {
          socketId: socket.id,
          name: userData.name,
          team: [],
          ready: false,
          hp: [],
          activePokemon: 0,
          selectedMove: null
        },
        guest: {
          socketId: null,
          name: '',
          team: [],
          ready: false,
          hp: [],
          activePokemon: 0,
          selectedMove: null
        },
        status: 'waiting',
        battleStarted: false,
        battleEnded: false,
        battleWinner: null,
        battleLog: [],
        createdAt: new Date().toISOString(),
        lastActivity: Date.now()
      };
      
      // Store session
      activeSessions.set(sessionId, sessionData);
      
      // Join socket room
      socket.join(sessionId);
      joinedSessions.add(sessionId);
      
      // Send session info back to host
      socket.emit('game_created', {
        sessionId,
        isHost: true,
        sessionData
      });
      
      console.log(`Created game session: ${sessionId} for user ${userData.name}`);
    } catch (error) {
      console.error('Error creating game:', error);
      socket.emit('error', { message: 'Failed to create game session' });
    }
  });
  
  // Guest joins an existing game
  socket.on('join_game', (data) => {
    try {
      const { sessionId, name } = data;
      
      if (!sessionId || !name) {
        socket.emit('error', { message: 'Missing session ID or name' });
        return;
      }
      
      // Check if session exists
      if (!activeSessions.has(sessionId)) {
        socket.emit('error', { message: 'Game session not found' });
        return;
      }
      
      const session = activeSessions.get(sessionId);
      
      // Check if session is joinable
      if (session.status !== 'waiting' || (session.guest.socketId && session.guest.socketId !== socket.id)) {
        socket.emit('error', { message: 'Game session is no longer available' });
        return;
      }
      
      // Special case: if this is the same client trying to rejoin
      const isRejoin = session.guest.name === name;
      
      // Join socket room
      socket.join(sessionId);
      joinedSessions.add(sessionId);
      
      // Update session data
      session.guest = {
        ...session.guest,
        socketId: socket.id,
        name: name
      };
      
      // Update last activity
      session.lastActivity = Date.now();
      activeSessions.set(sessionId, session);
      
      // Notify both players
      io.to(sessionId).emit('player_joined', { 
        sessionData: session
      });
      
      // Send session info to guest
      socket.emit('game_joined', {
        sessionId,
        isHost: false,
        sessionData: session
      });
      
      console.log(`Player ${name} ${isRejoin ? 'rejoined' : 'joined'} session: ${sessionId}`);
    } catch (error) {
      console.error('Error joining game:', error);
      socket.emit('error', { message: 'Failed to join game session' });
    }
  });
  
  // Player updates their data (team, ready status, etc.)
  socket.on('update_player', (data) => {
    try {
      const { sessionId, isHost, playerData } = data;
      
      if (!sessionId || typeof isHost !== 'boolean' || !playerData) {
        socket.emit('error', { message: 'Invalid update data' });
        return;
      }
      
      if (!activeSessions.has(sessionId)) {
        socket.emit('error', { message: 'Game session not found' });
        return;
      }
      
      const session = activeSessions.get(sessionId);
      
      // Verify the socket belongs to the correct player
      const playerKey = isHost ? 'host' : 'guest';
      if (session[playerKey].socketId !== socket.id) {
        socket.emit('error', { message: 'You are not authorized to update this player' });
        return;
      }
      
      // Update the correct player data
      session[playerKey] = { ...session[playerKey], ...playerData };
      
      // Update last activity timestamp
      session.lastActivity = Date.now();
      activeSessions.set(sessionId, session);
      
      // Broadcast updated session to all players in the room
      io.to(sessionId).emit('session_updated', { 
        sessionData: session
      });
    } catch (error) {
      console.error('Error updating player:', error);
      socket.emit('error', { message: 'Failed to update player data' });
    }
  });
  
  // Player updates battle status
  socket.on('update_battle', (data) => {
    try {
      const { sessionId, battleData } = data;
      
      if (!sessionId || !battleData) {
        socket.emit('error', { message: 'Invalid battle data' });
        return;
      }
      
      if (!activeSessions.has(sessionId)) {
        socket.emit('error', { message: 'Game session not found' });
        return;
      }
      
      const session = activeSessions.get(sessionId);
      
      // Verify the socket belongs to a player in this session
      const isPlayerInSession = (session.host.socketId === socket.id || session.guest.socketId === socket.id);
      if (!isPlayerInSession) {
        socket.emit('error', { message: 'You are not authorized to update this battle' });
        return;
      }
      
      // Update battle data
      const updatedSession = { ...session, ...battleData };
      
      // Handle special case for nested properties like host.hp and guest.hp
      if (battleData.host) {
        updatedSession.host = { ...updatedSession.host, ...battleData.host };
      }
      if (battleData.guest) {
        updatedSession.guest = { ...updatedSession.guest, ...battleData.guest };
      }
      
      // Update last activity timestamp
      updatedSession.lastActivity = Date.now();
      activeSessions.set(sessionId, updatedSession);
      
      // Broadcast updated session to all players in the room
      io.to(sessionId).emit('battle_updated', { 
        sessionData: updatedSession
      });
    } catch (error) {
      console.error('Error updating battle:', error);
      socket.emit('error', { message: 'Failed to update battle data' });
    }
  });
  
  // Handle disconnections
  socket.on('disconnect', () => {
    console.log(`Disconnected: ${socket.id}`);
    
    // Find sessions where this socket is participating
    for (const sessionId of joinedSessions) {
      if (activeSessions.has(sessionId)) {
        const session = activeSessions.get(sessionId);
        
        if (session.host.socketId === socket.id || session.guest.socketId === socket.id) {
          // Determine who disconnected
          const isHost = session.host.socketId === socket.id;
          const disconnectedPlayer = isHost ? 'host' : 'guest';
          
          // Notify remaining player
          io.to(sessionId).emit('player_disconnected', {
            disconnectedPlayer,
            message: `${isHost ? 'Host' : 'Guest'} has disconnected from the game.`
          });
          
          console.log(`${disconnectedPlayer} disconnected from session: ${sessionId}`);
          
          // If battle hasn't started, we can remove the session
          if (!session.battleStarted) {
            activeSessions.delete(sessionId);
            console.log(`Session ${sessionId} removed due to player disconnect`);
          } else {
            // For in-progress battles, mark the player as disconnected but keep the session for a while
            // in case they reconnect
            if (isHost) {
              session.host.disconnected = true;
            } else {
              session.guest.disconnected = true;
            }
            
            session.lastActivity = Date.now(); // Update activity time
            activeSessions.set(sessionId, session);
          }
        }
      }
    }
    
    // Clear the set of joined sessions
    joinedSessions.clear();
  });
  
  // Heartbeat to keep connection alive
  socket.on('heartbeat', (data) => {
    const { sessionId } = data;
    if (sessionId && activeSessions.has(sessionId)) {
      updateSessionActivity(sessionId);
    }
    socket.emit('heartbeat_response', { timestamp: Date.now() });
  });
});

// Get local IP address for display
const getLocalIpAddress = () => {
  const nets = networkInterfaces();
  const results = {};

  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      // Skip over non-IPv4 and internal (i.e. 127.0.0.1) addresses
      if (net.family === 'IPv4' && !net.internal) {
        if (!results[name]) {
          results[name] = [];
        }
        results[name].push(net.address);
      }
    }
  }
  
  // Try to find a sensible default
  for (const name of Object.keys(results)) {
    if (name.includes('wlan') || name.includes('eth') || name.includes('en0')) {
      return results[name][0];
    }
  }
  
  // Fallback: return the first IP we find
  for (const name of Object.keys(results)) {
    if (results[name].length > 0) {
      return results[name][0];
    }
  }
  
  return 'localhost';
};

const port = process.env.PORT || 3001;
const serverIp = getLocalIpAddress();

// Start the server
httpServer.listen(port, '0.0.0.0', () => {
  console.log(`
========================================
  Pokémon Battle Game Server
========================================
  Local:    http://localhost:${port}
  Network:  http://${serverIp}:${port}
  
  Connect to the Network URL from other
  devices on your local network
========================================

  Press Ctrl+C to stop the server
  `);
});