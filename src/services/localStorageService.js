// LocalStorage service for Pokemon Battle app

const STORAGE_KEYS = {
  TEAMS: 'pokemon-teams',
  FAVORITES: 'pokemon-favorites',
  BATTLE_HISTORY: 'pokemon-battle-history',
  MULTIPLAYER_SESSIONS: 'pokemon-multiplayer-sessions',
  USER_SETTINGS: 'pokemon-user-settings',
  DIFFICULTY_SETTINGS: 'pokemon-difficulty-settings'
};

// Generic localStorage utilities
const storage = {
  get: (key, defaultValue = null) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error(`Error reading from localStorage key "${key}":`, error);
      return defaultValue;
    }
  },

  set: (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`Error writing to localStorage key "${key}":`, error);
      return false;
    }
  },

  remove: (key) => {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`Error removing localStorage key "${key}":`, error);
      return false;
    }
  },

  clear: () => {
    try {
      localStorage.clear();
      return true;
    } catch (error) {
      console.error('Error clearing localStorage:', error);
      return false;
    }
  }
};

// Teams management
export const teamsService = {
  getAll: () => {
    return storage.get(STORAGE_KEYS.TEAMS, []);
  },

  create: (teamData) => {
    const teams = teamsService.getAll();
    const newTeam = {
      id: Date.now(),
      name: teamData.name || 'Unnamed Team',
      pokemons: teamData.pokemons || [],
      createdAt: new Date().toISOString(),
      ...teamData
    };

    teams.push(newTeam);
    storage.set(STORAGE_KEYS.TEAMS, teams);
    return newTeam;
  },

  update: (teamId, updateData) => {
    const teams = teamsService.getAll();
    const teamIndex = teams.findIndex(team => team.id === teamId);

    if (teamIndex === -1) {
      throw new Error(`Team with ID ${teamId} not found`);
    }

    teams[teamIndex] = { ...teams[teamIndex], ...updateData };
    storage.set(STORAGE_KEYS.TEAMS, teams);
    return teams[teamIndex];
  },

  delete: (teamId) => {
    const teams = teamsService.getAll();
    const filteredTeams = teams.filter(team => team.id !== teamId);
    storage.set(STORAGE_KEYS.TEAMS, filteredTeams);
    return true;
  },

  getById: (teamId) => {
    const teams = teamsService.getAll();
    return teams.find(team => team.id === teamId);
  }
};

// Favorites management
export const favoritesService = {
  getAll: () => {
    return storage.get(STORAGE_KEYS.FAVORITES, []);
  },

  add: (pokemon) => {
    const favorites = favoritesService.getAll();

    // Check if already exists
    if (favorites.some(fav => fav.id === pokemon.id)) {
      return favorites;
    }

    favorites.push({
      ...pokemon,
      addedAt: new Date().toISOString()
    });

    storage.set(STORAGE_KEYS.FAVORITES, favorites);
    return favorites;
  },

  remove: (pokemonId) => {
    const favorites = favoritesService.getAll();
    const filteredFavorites = favorites.filter(fav => fav.id !== pokemonId);
    storage.set(STORAGE_KEYS.FAVORITES, filteredFavorites);
    return filteredFavorites;
  },

  isFavorite: (pokemonId) => {
    const favorites = favoritesService.getAll();
    return favorites.some(fav => fav.id === pokemonId);
  },

  clear: () => {
    storage.set(STORAGE_KEYS.FAVORITES, []);
    return true;
  }
};

// Battle history management
export const battleHistoryService = {
  getAll: () => {
    return storage.get(STORAGE_KEYS.BATTLE_HISTORY, []);
  },

  add: (battleRecord) => {
    const history = battleHistoryService.getAll();
    const newRecord = {
      id: Date.now(),
      date: new Date().toISOString(),
      ...battleRecord
    };

    // Add to beginning of array (most recent first)
    history.unshift(newRecord);

    // Keep only last 100 battles to prevent storage bloat
    const trimmedHistory = history.slice(0, 100);

    storage.set(STORAGE_KEYS.BATTLE_HISTORY, trimmedHistory);
    return newRecord;
  },

  getById: (recordId) => {
    const history = battleHistoryService.getAll();
    return history.find(record => record.id === recordId);
  },

  clear: () => {
    storage.set(STORAGE_KEYS.BATTLE_HISTORY, []);
    return true;
  },

  getByType: (battleType) => {
    const history = battleHistoryService.getAll();
    return history.filter(record => record.type === battleType);
  },

  getStats: () => {
    const history = battleHistoryService.getAll();

    const stats = {
      total: history.length,
      wins: 0,
      losses: 0,
      draws: 0,
      singleBattles: 0,
      teamBattles: 0,
      multiplayerBattles: 0
    };

    history.forEach(record => {
      // Count results
      switch (record.result) {
        case 'win':
          stats.wins++;
          break;
        case 'loss':
          stats.losses++;
          break;
        case 'draw':
          stats.draws++;
          break;
      }

      // Count battle types
      switch (record.type) {
        case 'single':
          stats.singleBattles++;
          break;
        case 'team':
          stats.teamBattles++;
          break;
        case 'multiplayer':
          stats.multiplayerBattles++;
          break;
      }
    });

    stats.winRate = stats.total > 0 ? ((stats.wins / stats.total) * 100).toFixed(1) : 0;

    return stats;
  }
};

// Multiplayer sessions management (for local session storage)
export const multiplayerSessionsService = {
  getAll: () => {
    return storage.get(STORAGE_KEYS.MULTIPLAYER_SESSIONS, []);
  },

  create: (sessionData) => {
    const sessions = multiplayerSessionsService.getAll();
    const newSession = {
      id: `session-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      createdAt: new Date().toISOString(),
      status: 'waiting',
      ...sessionData
    };

    sessions.push(newSession);
    storage.set(STORAGE_KEYS.MULTIPLAYER_SESSIONS, sessions);
    return newSession;
  },

  update: (sessionId, updateData) => {
    const sessions = multiplayerSessionsService.getAll();
    const sessionIndex = sessions.findIndex(session => session.id === sessionId);

    if (sessionIndex === -1) {
      throw new Error(`Session with ID ${sessionId} not found`);
    }

    sessions[sessionIndex] = {
      ...sessions[sessionIndex],
      ...updateData,
      updatedAt: new Date().toISOString()
    };

    storage.set(STORAGE_KEYS.MULTIPLAYER_SESSIONS, sessions);
    return sessions[sessionIndex];
  },

  getById: (sessionId) => {
    const sessions = multiplayerSessionsService.getAll();
    return sessions.find(session => session.id === sessionId);
  },

  delete: (sessionId) => {
    const sessions = multiplayerSessionsService.getAll();
    const filteredSessions = sessions.filter(session => session.id !== sessionId);
    storage.set(STORAGE_KEYS.MULTIPLAYER_SESSIONS, filteredSessions);
    return true;
  },

  cleanup: () => {
    const sessions = multiplayerSessionsService.getAll();
    const now = new Date();
    const twoHoursAgo = new Date(now.getTime() - (2 * 60 * 60 * 1000));

    const activeSessions = sessions.filter(session => {
      const sessionDate = new Date(session.createdAt);
      return sessionDate > twoHoursAgo;
    });

    storage.set(STORAGE_KEYS.MULTIPLAYER_SESSIONS, activeSessions);
    return activeSessions.length;
  }
};

// User settings management
export const userSettingsService = {
  get: () => {
    return storage.get(STORAGE_KEYS.USER_SETTINGS, {
      soundEnabled: true,
      animationsEnabled: true,
      autoSave: true,
      theme: 'retro',
      preferredOrientation: 'auto'
    });
  },

  update: (settings) => {
    const currentSettings = userSettingsService.get();
    const newSettings = { ...currentSettings, ...settings };
    storage.set(STORAGE_KEYS.USER_SETTINGS, newSettings);
    return newSettings;
  },

  reset: () => {
    storage.remove(STORAGE_KEYS.USER_SETTINGS);
    return userSettingsService.get();
  }
};

// Difficulty settings management
export const difficultySettingsService = {
  get: () => {
    return storage.get(STORAGE_KEYS.DIFFICULTY_SETTINGS, {
      currentDifficulty: 'basic',
      customSettings: {
        aiIntelligence: 'basic',
        statMultiplier: 1.0,
        levelAdjustment: 0
      }
    });
  },

  update: (settings) => {
    const currentSettings = difficultySettingsService.get();
    const newSettings = { ...currentSettings, ...settings };
    storage.set(STORAGE_KEYS.DIFFICULTY_SETTINGS, newSettings);
    return newSettings;
  },

  setDifficulty: (difficulty) => {
    return difficultySettingsService.update({ currentDifficulty: difficulty });
  }
};

// Export storage keys for external use
export { STORAGE_KEYS };

// Export main storage utility
export default storage;

// Utility functions
export const clearAllData = () => {
  Object.values(STORAGE_KEYS).forEach(key => {
    storage.remove(key);
  });
  return true;
};

export const exportData = () => {
  const data = {};
  Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
    data[name] = storage.get(key);
  });
  return data;
};

export const importData = (data) => {
  try {
    Object.entries(data).forEach(([name, value]) => {
      const key = STORAGE_KEYS[name];
      if (key && value !== undefined) {
        storage.set(key, value);
      }
    });
    return true;
  } catch (error) {
    console.error('Error importing data:', error);
    return false;
  }
};

// Initialize cleanup on load
if (typeof window !== 'undefined') {
  // Clean up old multiplayer sessions on app load
  multiplayerSessionsService.cleanup();
}