import { useState } from 'react';
import { X, ChevronRight, ChevronLeft, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Gale = ({ onClose }) => {
  const [currentTip, setCurrentTip] = useState(0);
  
  const tips = [
    {
      title: "WELCOME, TRAINER!",
      content: "I'M GALE, YOUR GUIDE TO THE POKEMON BATTLE SIMULATOR. LET ME SHOW YOU AROUND!",
      icon: "G"
    },
    {
      title: "POKEDEX",
      content: "DISCOVER ALL POKEMON WITH DETAILED INFORMATION ABOUT THEIR STATS, ABILITIES, AND MOVES.",
      icon: "P"
    },
    {
      title: "TEAM BUILDING",
      content: "CREATE POWERFUL TEAMS OF UP TO 6 POKEMON THAT COMPLEMENT EACH OTHER'S STRENGTHS.",
      icon: "T"
    },
    {
      title: "BATTLE SYSTEM",
      content: "CHALLENGE THE AI TO 1V1 BATTLES OR TEAM BATTLES. TYPE EFFECTIVENESS AND STATS MATTER!",
      icon: "B"
    },
    {
      title: "MULTIPLAYER",
      content: "CHALLENGE YOUR FRIENDS TO BATTLES USING THE MULTIPLAYER MODE OVER A LOCAL NETWORK.",
      icon: "M"
    }
  ];

  // Gale character assets
  const galeAvatar = {
    default: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/150.png", // Mewtwo
    happy: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png", // Pikachu
    explaining: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/151.png", // Mew
    excited: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/133.png", // Eevee
    technical: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/385.png" // Jirachi
  };
  
  // Map tip icons to avatar expressions
  const getTipAvatar = (tipIndex) => {
    switch (tipIndex) {
      case 0: return galeAvatar.happy;
      case 1: return galeAvatar.explaining;
      case 2: return galeAvatar.technical;
      case 3: return galeAvatar.excited;
      case 4: return galeAvatar.explaining;
      default: return galeAvatar.default;
    }
  };
  
  const nextTip = () => {
    setCurrentTip((prev) => (prev === tips.length - 1 ? 0 : prev + 1));
  };
  
  const prevTip = () => {
    setCurrentTip((prev) => (prev === 0 ? tips.length - 1 : prev - 1));
  };
  
  return (
    <motion.div 
      className="fixed bottom-4 right-4 z-50 w-64"
      initial={{ opacity: 0, y: 20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.9 }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
    >
      <motion.div 
        className="retro-dialog"
        animate={{ boxShadow: ["0px 4px 20px rgba(0,0,0,0.2)", "0px 8px 30px rgba(0,0,0,0.4)", "0px 4px 20px rgba(0,0,0,0.2)"] }}
        transition={{ repeat: Infinity, duration: 4 }}
      >
        <div className="pixel-card-header flex justify-between items-center">
          <div className="flex items-center gap-2">
            <motion.div 
              className="w-8 h-8 bg-retro-green flex items-center justify-center rounded-full overflow-hidden border-2 border-retro-darkest-green"
              whileHover={{ scale: 1.1, rotate: [0, -5, 5, 0] }}
              transition={{ duration: 0.5 }}
            >
              <motion.img 
                src={getTipAvatar(currentTip)} 
                alt="Gale" 
                className="w-full h-full object-contain"
                animate={{ y: [0, -2, 0] }}
                transition={{ repeat: Infinity, duration: 2 }}
              />
            </motion.div>
            <h3 className="text-xs">GALE'S TIPS</h3>
          </div>
          <motion.button 
            onClick={onClose}
            className="text-retro-light-blue hover:text-retro-white"
            whileHover={{ scale: 1.2, rotate: 90 }}
            whileTap={{ scale: 0.8 }}
          >
            <X size={14} />
          </motion.button>
        </div>
        
        <div className="p-3">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentTip}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              <motion.h4 
                className="text-xs text-retro-yellow mb-2"
                animate={{ 
                  scale: [1, 1.03, 1],
                }}
                transition={{ 
                  repeat: Infinity, 
                  duration: 1.5 
                }}
              >
                {tips[currentTip].title}
              </motion.h4>
              
              <p className="text-xs mb-4">
                {tips[currentTip].content}
              </p>
            </motion.div>
          </AnimatePresence>
          
          <div className="flex justify-between items-center">
            <motion.button 
              onClick={prevTip}
              className="w-6 h-6 flex items-center justify-center bg-retro-dark-blue hover:bg-retro-blue"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <ChevronLeft size={14} />
            </motion.button>
            
            <div className="flex gap-1">
              {tips.map((_, index) => (
                <motion.span 
                  key={index}
                  className={`block w-2 h-2 ${
                    index === currentTip ? 'bg-retro-yellow' : 'bg-retro-dark-blue'
                  }`}
                  animate={index === currentTip ? {
                    scale: [1, 1.3, 1],
                  } : {}}
                  transition={index === currentTip ? {
                    repeat: Infinity,
                    duration: 1.5
                  } : {}}
                />
              ))}
            </div>
            
            <motion.button 
              onClick={nextTip}
              className="w-6 h-6 flex items-center justify-center bg-retro-dark-blue hover:bg-retro-blue"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <ChevronRight size={14} />
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Gale;