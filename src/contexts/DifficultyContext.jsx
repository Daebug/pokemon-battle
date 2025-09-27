import { createContext, useState, useEffect, useContext } from 'react';

const DifficultyContext = createContext();

export const useDifficulty = () => useContext(DifficultyContext);

export const DifficultyProvider = ({ children }) => {
  const [difficulty, setDifficulty] = useState(() => {
    const storedDifficulty = localStorage.getItem('pokemon-difficulty');
    return storedDifficulty ? storedDifficulty : 'normal';
  });

  useEffect(() => {
    localStorage.setItem('pokemon-difficulty', difficulty);
  }, [difficulty]);

  // Stat multipliers for different difficulty levels
  const getStatMultiplier = () => {
    switch(difficulty) {
      case 'easy':
        return 0.8; // Opponent's stats are 80% of normal
      case 'normal':
        return 1.0; // Normal stats
      case 'hard':
        return 1.2; // Opponent's stats are 120% of normal
      case 'expert':
        return 1.5; // Opponent's stats are 150% of normal
      default:
        return 1.0;
    }
  };

  // Level adjustments for different difficulty levels
  const getLevelAdjustment = () => {
    switch(difficulty) {
      case 'easy':
        return -5; // 5 levels lower than player
      case 'normal':
        return 0; // Same level as player
      case 'hard':
        return 5; // 5 levels higher than player
      case 'expert':
        return 10; // 10 levels higher than player
      default:
        return 0;
    }
  };

  // AI decision making improvement for higher difficulties
  const getAIIntelligence = () => {
    switch(difficulty) {
      case 'easy':
        return 'random'; // Completely random move selection
      case 'normal':
        return 'basic'; // Basic type advantage awareness
      case 'hard':
        return 'smart'; // Smart move selection based on effectiveness
      case 'expert':
        return 'strategic'; // Strategic decision making with prediction
      default:
        return 'basic';
    }
  };

  // Get adjusters object containing all difficulty-related adjustments
  const getDifficultyAdjusters = () => {
    return {
      statMultiplier: getStatMultiplier(),
      levelAdjustment: getLevelAdjustment(),
      aiIntelligence: getAIIntelligence()
    };
  };

  return (
    <DifficultyContext.Provider value={{ 
      difficulty, 
      setDifficulty,
      getDifficultyAdjusters
    }}>
      {children}
    </DifficultyContext.Provider>
  );
};