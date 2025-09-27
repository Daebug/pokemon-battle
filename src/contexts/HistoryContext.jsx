import { createContext, useState, useEffect, useContext } from 'react';
import { battleHistoryService } from '../services/localStorageService.js';

const HistoryContext = createContext();

export const useHistory = () => useContext(HistoryContext);

export const HistoryProvider = ({ children }) => {
  const [battleHistory, setBattleHistory] = useState(() => {
    return battleHistoryService.getAll();
  });

  // Sync with localStorage
  useEffect(() => {
    const savedHistory = battleHistoryService.getAll();
    if (JSON.stringify(savedHistory) !== JSON.stringify(battleHistory)) {
      setBattleHistory(savedHistory);
    }
  }, [battleHistory]);

  const addBattleRecord = (record) => {
    try {
      const battleRecord = battleHistoryService.add(record);
      setBattleHistory(battleHistoryService.getAll());
      return battleRecord.id;
    } catch (error) {
      console.error('Error adding battle record:', error);
      return null;
    }
  };

  const clearHistory = () => {
    try {
      battleHistoryService.clear();
      setBattleHistory([]);
      return true;
    } catch (error) {
      console.error('Error clearing history:', error);
      return false;
    }
  };

  const getBattleRecord = (recordId) => {
    return battleHistoryService.getById(recordId);
  };

  const getBattleStats = () => {
    return battleHistoryService.getStats();
  };

  const getBattlesByType = (battleType) => {
    return battleHistoryService.getByType(battleType);
  };

  return (
    <HistoryContext.Provider value={{
      battleHistory,
      addBattleRecord,
      clearHistory,
      getBattleRecord,
      getBattleStats,
      getBattlesByType
    }}>
      {children}
    </HistoryContext.Provider>
  );
};