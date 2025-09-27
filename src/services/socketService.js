import { io } from 'socket.io-client';

let socket = null;
let reconnectAttempts = 0;
const MAX_RECONNECT_ATTEMPTS = 5;
let lastSessionId = null;
let reconnectListeners = [];

// Get the server URL (development or production)
const getServerUrl = () => {
  // In development, connect to the local server
  if (import.meta.env.DEV) {
    // Try to use the host's network IP if available from the server
    return `${window.location.hostname}:3001`;
  }
  
  // In production, use the same hostname as the app is being served from
  return window.location.host;
};

// Initialize socket connection
export const initSocket = () => {
  if (!socket) {
    const serverUrl = getServerUrl();
    
    // Configure socket with reconnection options
    socket = io(serverUrl, {
      reconnection: true,
      reconnectionAttempts: MAX_RECONNECT_ATTEMPTS,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20000
    });
    
    // Set up basic event handlers
    socket.on('connect', () => {
      console.log('Connected to server');
      reconnectAttempts = 0;
      
      // Notify reconnect listeners
      reconnectListeners.forEach(listener => listener('reconnect'));
      
      // Try to rejoin session if we have one
      if (lastSessionId) {
        console.log(`Attempting to rejoin session ${lastSessionId}`);
        // Logic to rejoin would go here
      }
    });
    
    socket.on('connect_error', (error) => {
      console.error('Connection error:', error);
      reconnectAttempts++;
      
      // Notify listeners of connection error
      reconnectListeners.forEach(listener => listener('connect_error'));
    });
    
    socket.on('disconnect', (reason) => {
      console.log(`Disconnected: ${reason}`);
      
      // Notify listeners of disconnect
      reconnectListeners.forEach(listener => listener('disconnect'));
      
      // If server shut down or network is down, try manual reconnect
      if (reason === 'io server disconnect' || reason === 'transport close') {
        // Try to reconnect manually if auto-reconnection fails
        setTimeout(() => {
          if (!socket.connected && reconnectAttempts < MAX_RECONNECT_ATTEMPTS) {
            console.log(`Manual reconnection attempt ${reconnectAttempts + 1}/${MAX_RECONNECT_ATTEMPTS}`);
            socket.connect();
          }
        }, 2000);
      }
    });
    
    socket.on('reconnect_attempt', (attemptNumber) => {
      console.log(`Reconnection attempt ${attemptNumber}/${MAX_RECONNECT_ATTEMPTS}`);
      reconnectAttempts = attemptNumber;
      
      // Notify listeners of reconnection attempt
      reconnectListeners.forEach(listener => listener('reconnect_attempt'));
    });
    
    socket.on('reconnect_failed', () => {
      console.log('Failed to reconnect after maximum attempts');
      
      // Notify listeners of reconnection failure
      reconnectListeners.forEach(listener => listener('reconnect_failed'));
    });
    
    socket.on('error', (data) => {
      console.error('Server error:', data.message);
      
      // Notify listeners of error
      reconnectListeners.forEach(listener => listener('error'));
    });
  }
  
  return socket;
};

// Get the socket instance
export const getSocket = () => {
  if (!socket) {
    return initSocket();
  }
  return socket;
};

// Add connection status listener
export const addConnectionListener = (callback) => {
  reconnectListeners.push(callback);
  return () => {
    reconnectListeners = reconnectListeners.filter(listener => listener !== callback);
  };
};

// Force reconnection
export const forceReconnect = () => {
  if (socket) {
    console.log('Forcing reconnection...');
    socket.disconnect();
    socket.connect();
  }
};

// Create a new multiplayer session
export const createMultiplayerSession = (userData) => {
  return new Promise((resolve, reject) => {
    const socket = getSocket();
    
    // Set up the response handler
    socket.once('game_created', (data) => {
      lastSessionId = data.sessionId; // Store session ID for potential reconnects
      resolve(data);
    });
    
    // Handle errors
    socket.once('error', (error) => {
      reject(error);
    });
    
    // Send the request
    socket.emit('create_game', userData);
  });
};

// Join an existing multiplayer session
export const joinMultiplayerSession = (sessionId, name) => {
  return new Promise((resolve, reject) => {
    const socket = getSocket();
    
    // Set up the response handler
    socket.once('game_joined', (data) => {
      lastSessionId = sessionId; // Store session ID for potential reconnects
      resolve(data);
    });
    
    // Handle errors
    socket.once('error', (error) => {
      reject(error);
    });
    
    // Send the request
    socket.emit('join_game', { sessionId, name });
  });
};

// Rejoin a specific session (useful after reconnection)
export const rejoinSession = (sessionId, isHost, playerName) => {
  return new Promise((resolve, reject) => {
    const socket = getSocket();
    
    if (!socket.connected) {
      reject(new Error('Socket not connected'));
      return;
    }
    
    if (isHost) {
      // If host, create a new session with the same session ID
      socket.emit('rejoin_game', { 
        sessionId, 
        name: playerName,
        isHost: true
      });
    } else {
      // If guest, join the existing session
      socket.emit('rejoin_game', { 
        sessionId, 
        name: playerName,
        isHost: false
      });
    }
    
    // Set up response handlers
    socket.once('rejoin_success', (data) => {
      resolve(data);
    });
    
    socket.once('error', (error) => {
      reject(error);
    });
  });
};

// Update player data
export const updatePlayerData = (sessionId, isHost, playerData) => {
  const socket = getSocket();
  socket.emit('update_player', { sessionId, isHost, playerData });
};

// Update battle data
export const updateBattleData = (sessionId, battleData) => {
  const socket = getSocket();
  socket.emit('update_battle', { sessionId, battleData });
};

// Handle player leaving/fleeing
export const leaveBattle = (sessionId, isHost, reason = 'flee') => {
  const socket = getSocket();
  socket.emit('leave_battle', { sessionId, isHost, reason });
};

// Listen for various events
export const onSessionUpdated = (callback) => {
  const socket = getSocket();
  socket.on('session_updated', callback);
  return () => socket.off('session_updated', callback);
};

export const onBattleUpdated = (callback) => {
  const socket = getSocket();
  socket.on('battle_updated', callback);
  return () => socket.off('battle_updated', callback);
};

export const onPlayerJoined = (callback) => {
  const socket = getSocket();
  socket.on('player_joined', callback);
  return () => socket.off('player_joined', callback);
};

export const onPlayerDisconnected = (callback) => {
  const socket = getSocket();
  socket.on('player_disconnected', callback);
  return () => socket.off('player_disconnected', callback);
};

export const onPlayerReconnected = (callback) => {
  const socket = getSocket();
  socket.on('player_reconnected', callback);
  return () => socket.off('player_reconnected', callback);
};

// Get connection status
export const getConnectionStatus = () => {
  if (!socket) return 'not_initialized';
  if (socket.connected) return 'connected';
  if (socket.disconnected) return 'disconnected';
  return 'connecting';
};

// Get current reconnection attempt number
export const getReconnectAttempts = () => {
  return reconnectAttempts;
};

// Cleanup all listeners
export const cleanup = () => {
  if (socket) {
    socket.off('session_updated');
    socket.off('battle_updated');
    socket.off('player_joined');
    socket.off('player_disconnected');
    socket.off('player_reconnected');
    
    reconnectListeners = [];
  }
};

// Disconnect from server
export const disconnect = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
    lastSessionId = null;
    reconnectAttempts = 0;
  }
};

export default {
  initSocket,
  getSocket,
  getConnectionStatus,
  getReconnectAttempts,
  addConnectionListener,
  forceReconnect,
  createMultiplayerSession,
  joinMultiplayerSession,
  rejoinSession,
  updatePlayerData,
  updateBattleData,
  leaveBattle,
  onSessionUpdated,
  onBattleUpdated,
  onPlayerJoined,
  onPlayerDisconnected,
  onPlayerReconnected,
  cleanup,
  disconnect
};