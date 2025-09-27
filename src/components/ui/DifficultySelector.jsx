import { useState, useEffect } from 'react';
import { Shield, Zap, Skull } from 'lucide-react';
import { useDifficulty } from '../../contexts/DifficultyContext';

const DifficultySelector = () => {
  const { difficulty, setDifficulty } = useDifficulty();
  const [selectedIndex, setSelectedIndex] = useState(0);

  const difficultyOptions = [
    { 
      value: 'easy', 
      label: 'EASY', 
      description: 'LOWER LEVELS & STATS', 
      icon: <Shield size={16} />,
      color: 'bg-retro-green',
      textColor: 'text-retro-green'
    },
    { 
      value: 'normal', 
      label: 'NORMAL', 
      description: 'BALANCED DIFFICULTY', 
      icon: <Zap size={16} />,
      color: 'bg-retro-yellow',
      textColor: 'text-retro-yellow'
    },
    { 
      value: 'hard', 
      label: 'HARD', 
      description: 'HIGHER LEVELS & STATS', 
      icon: <Zap size={16} />,
      color: 'bg-retro-dark-red',
      textColor: 'text-retro-dark-red'
    },
    { 
      value: 'expert', 
      label: 'EXPERT', 
      description: 'MASTER DIFFICULTY', 
      icon: <Skull size={16} />,
      color: 'bg-retro-darkest-red',
      textColor: 'text-retro-red'
    }
  ];

  // Set the initially selected index based on current difficulty
  useEffect(() => {
    const index = difficultyOptions.findIndex(option => option.value === difficulty);
    if (index !== -1) {
      setSelectedIndex(index);
    }
  }, [difficulty]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      switch(e.key) {
        case 'ArrowUp':
          setSelectedIndex(prev => Math.max(0, prev - 1));
          break;
        case 'ArrowDown':
          setSelectedIndex(prev => Math.min(difficultyOptions.length - 1, prev + 1));
          break;
        case 'Enter':
          handleDifficultyChange(difficultyOptions[selectedIndex].value);
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, difficultyOptions]);

  const handleDifficultyChange = (value) => {
    setDifficulty(value);
  };

  return (
    <div className="retro-dialog">
      <div className="pixel-card-header flex items-center justify-between">
        <h3 className="text-xs">DIFFICULTY LEVEL</h3>
        <div className="w-4 h-4 bg-retro-dark-blue"></div>
      </div>
      
      <div className="p-2">
        <div className="grid gap-2">
          {difficultyOptions.map((option, index) => (
            <button
              key={option.value}
              onClick={() => {
                handleDifficultyChange(option.value);
                setSelectedIndex(index);
              }}
              onMouseEnter={() => setSelectedIndex(index)}
              className={`px-2 py-2 flex items-center justify-between ${
                index === selectedIndex ? 'bg-retro-dark-blue' : 'bg-retro-darkest-green'
              } border-l-4 ${option.color} transition-all`}
            >
              <div className="flex items-center gap-2">
                {difficulty === option.value && (
                  <span className="text-retro-yellow">►</span>
                )}
                <div className={`w-6 h-6 flex items-center justify-center ${option.color}`}>
                  {option.icon}
                </div>
                <span className={`text-xs ${
                  difficulty === option.value ? 'text-retro-light-green' : 'text-retro-gray'
                }`}>
                  {option.label}
                </span>
              </div>
              
              {difficulty === option.value && (
                <div className="w-2 h-2 bg-retro-yellow"></div>
              )}
            </button>
          ))}
        </div>
        
        {/* Description of selected difficulty */}
        <div className="mt-3 p-2 text-box">
          <p className="text-xs">{difficultyOptions[selectedIndex].description}</p>
          <p className="text-xs mt-1">
            {selectedIndex === 0 && "RECOMMENDED FOR BEGINNERS"}
            {selectedIndex === 1 && "STANDARD CHALLENGE"}
            {selectedIndex === 2 && "FOR EXPERIENCED TRAINERS"}
            {selectedIndex === 3 && "MAXIMUM CHALLENGE!"}
          </p>
        </div>
      </div>
      
      <div className="p-2 border-t border-retro-dark-blue text-xs text-retro-gray">
        <div className="flex items-center gap-2 justify-between">
          <div className="flex items-center gap-1">
            <span className="inline-block w-2 h-2 bg-retro-green"></span>
            <span>A: SELECT</span>
          </div>
          <div className="flex items-center gap-1">
            <span>↑↓: NAVIGATE</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DifficultySelector;