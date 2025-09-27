import { execSync } from 'child_process';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';

// Get the current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('='.repeat(50));
console.log('Building server executable...');
console.log('='.repeat(50));

// Create a temporary package.json for the server
const serverPackageJson = {
  "name": "pokemon-battle-server",
  "version": "1.0.0",
  "type": "module",
  "bin": "server.js",
  "dependencies": {
    "express": "^4.18.2",
    "socket.io": "^4.7.2",
    "json-server": "^0.17.3"
  }
};

// Create a 'server-build' directory if it doesn't exist
const buildDir = path.join(__dirname, 'server-build');
if (!fs.existsSync(buildDir)) {
  fs.mkdirSync(buildDir);
}

// Write the temporary package.json
fs.writeFileSync(
  path.join(buildDir, 'package.json'),
  JSON.stringify(serverPackageJson, null, 2)
);

// Copy the server.js file
fs.copyFileSync(
  path.join(__dirname, 'server.js'),
  path.join(buildDir, 'server.js')
);

// Copy the db.json file
fs.copyFileSync(
  path.join(__dirname, 'db.json'),
  path.join(buildDir, 'db.json')
);

// Create a dist directory in the server-build folder for the frontend
const distDir = path.join(buildDir, 'dist');
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir);
}

// Copy the built frontend files to the server's dist directory
console.log('Copying frontend files to server distribution...');
try {
  const frontendDistDir = path.join(__dirname, 'dist');
  if (fs.existsSync(frontendDistDir)) {
    const copyDir = (src, dest) => {
      const entries = fs.readdirSync(src, { withFileTypes: true });

      entries.forEach(entry => {
        const srcPath = path.join(src, entry.name);
        const destPath = path.join(dest, entry.name);

        if (entry.isDirectory()) {
          if (!fs.existsSync(destPath)) {
            fs.mkdirSync(destPath);
          }
          copyDir(srcPath, destPath);
        } else {
          fs.copyFileSync(srcPath, destPath);
        }
      });
    };

    copyDir(frontendDistDir, distDir);
    console.log('Frontend files copied successfully.');
  } else {
    console.error('Frontend build not found. Please run "npm run build" first.');
    process.exit(1);
  }
} catch (error) {
  console.error('Error copying frontend files:', error);
  process.exit(1);
}

// Create a README file with instructions
const readmeContent = `# Pokémon Battle Game Server

This executable contains both the server and frontend for the Pokémon Battle game.

## Running the Server

1. Double-click the executable file:
   - pokemon-battle-server-win.exe (Windows)
   - pokemon-battle-server-macos (macOS)
   - pokemon-battle-server-linux (Linux)

2. The server will start and display information about the local network.

3. Players can connect by:
   - On the host computer: Open a browser and go to http://localhost:3001
   - From other devices on the same network: Use the displayed network URL

## Multiplayer Instructions

1. Both players need to be on the same WiFi network
2. The host creates a game and shares the room code
3. The guest joins using the room code
4. Build your teams and battle!

## Troubleshooting

- If you see a firewall warning, allow the application to communicate on private networks
- If players can't connect, ensure they are on the same network
- Restart the server if any issues persist

Enjoy the game!
`;

fs.writeFileSync(
  path.join(buildDir, 'README.md'),
  readmeContent
);

// Create a simple startup script that serves the static files
const serverWithStaticContent = `
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';
import { networkInterfaces } from 'os';
import JsonServer from 'json-server';

// Initialize Express app
const app = express();
const httpServer = createServer(app);

// Set up Socket.IO with CORS enabled
const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Get current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Set up JSON Server
const jsonServerRouter = JsonServer.router(path.join(__dirname, 'db.json'));
const jsonServerMiddlewares = JsonServer.defaults();

// Apply JSON Server middlewares
app.use('/api', jsonServerMiddlewares);
app.use('/api', jsonServerRouter);

// Serve static files from the dist directory
app.use(express.static(path.join(__dirname, 'dist')));

// Serve index.html for all routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

// Track active game sessions
const activeSessions = new Map();

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log(\`New connection: \${socket.id}\`);
  
  // Host creates a new game
  socket.on('create_game', (userData) => {
    const sessionId = \`session-\${Date.now()}-\${Math.random().toString(36).substring(2, 9)}\`;
    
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
      createdAt: new Date().toISOString()
    };
    
    // Store session
    activeSessions.set(sessionId, sessionData);
    
    // Join socket room
    socket.join(sessionId);
    
    // Send session info back to host
    socket.emit('game_created', {
      sessionId,
      isHost: true,
      sessionData
    });
    
    console.log(\`Created game session: \${sessionId}\`);
  });
  
  // Guest joins an existing game
  socket.on('join_game', (data) => {
    const { sessionId, name } = data;
    
    // Check if session exists
    if (!activeSessions.has(sessionId)) {
      socket.emit('error', { message: 'Game session not found' });
      return;
    }
    
    const session = activeSessions.get(sessionId);
    
    // Check if session is joinable
    if (session.status !== 'waiting' || session.guest.socketId) {
      socket.emit('error', { message: 'Game session is no longer available' });
      return;
    }
    
    // Join socket room
    socket.join(sessionId);
    
    // Update session data
    session.guest = {
      ...session.guest,
      socketId: socket.id,
      name: name
    };
    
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
    
    console.log(\`Player \${name} joined session: \${sessionId}\`);
  });
  
  // Player updates their data (team, ready status, etc.)
  socket.on('update_player', (data) => {
    const { sessionId, isHost, playerData } = data;
    
    if (!activeSessions.has(sessionId)) {
      socket.emit('error', { message: 'Game session not found' });
      return;
    }
    
    const session = activeSessions.get(sessionId);
    
    // Update the correct player data
    if (isHost) {
      session.host = { ...session.host, ...playerData };
    } else {
      session.guest = { ...session.guest, ...playerData };
    }
    
    activeSessions.set(sessionId, session);
    
    // Broadcast updated session to all players in the room
    io.to(sessionId).emit('session_updated', { 
      sessionData: session
    });
  });
  
  // Player updates battle status
  socket.on('update_battle', (data) => {
    const { sessionId, battleData } = data;
    
    if (!activeSessions.has(sessionId)) {
      socket.emit('error', { message: 'Game session not found' });
      return;
    }
    
    const session = activeSessions.get(sessionId);
    
    // Update battle data
    const updatedSession = { ...session, ...battleData };
    activeSessions.set(sessionId, updatedSession);
    
    // Broadcast updated session to all players in the room
    io.to(sessionId).emit('battle_updated', { 
      sessionData: updatedSession
    });
  });
  
  // Handle disconnections
  socket.on('disconnect', () => {
    console.log(\`Disconnected: \${socket.id}\`);
    
    // Find sessions where this socket is participating
    for (const [sessionId, session] of activeSessions.entries()) {
      if (session.host.socketId === socket.id || session.guest.socketId === socket.id) {
        // Determine who disconnected
        const isHost = session.host.socketId === socket.id;
        const disconnectedPlayer = isHost ? 'host' : 'guest';
        
        // Notify remaining player
        io.to(sessionId).emit('player_disconnected', {
          disconnectedPlayer,
          message: \`\${isHost ? 'Host' : 'Guest'} has disconnected from the game.\`
        });
        
        console.log(\`\${disconnectedPlayer} disconnected from session: \${sessionId}\`);
        
        // If battle hasn't started, we can remove the session
        if (!session.battleStarted) {
          activeSessions.delete(sessionId);
          console.log(\`Session \${sessionId} removed due to player disconnect\`);
        }
      }
    }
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
  console.log(\`
========================================
  Pokémon Battle Game Server
========================================
  Local:    http://localhost:\${port}
  Network:  http://\${serverIp}:\${port}
  
  Connect to the Network URL from other
  devices on your local network
========================================

  Press Ctrl+C to stop the server
  \`);
});
`;

fs.writeFileSync(
  path.join(buildDir, 'server.js'),
  serverWithStaticContent
);

// Use pkg to build the executable
console.log('Building executables with pkg...');
try {
  process.chdir(buildDir);
  
  execSync('npx pkg . --target node16-win-x64,node16-macos-x64,node16-linux-x64 --output pokemon-battle-server', 
    { stdio: 'inherit' });
  
  console.log('='.repeat(50));
  console.log('Build completed successfully!');
  console.log('Executables are available in the server-build directory:');
  console.log('- pokemon-battle-server-win.exe (Windows)');
  console.log('- pokemon-battle-server-macos (macOS)');
  console.log('- pokemon-battle-server-linux (Linux)');
  console.log('='.repeat(50));
} catch (error) {
  console.error('Error building executables:', error);
  process.exit(1);
}