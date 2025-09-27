import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Zap, ArrowLeft, RotateCcw, Save, ChevronRight, ChevronLeft, Shield } from 'lucide-react';
import { getPokemonList, getPokemonByNameOrId } from '../services/pokeApi';
import { simulateBattle } from '../services/battleService';
import { useTeams } from '../contexts/TeamsContext';
import { useHistory } from '../contexts/HistoryContext';
import { useDifficulty } from '../contexts/DifficultyContext';
import TypeBadge from '../components/ui/TypeBadge';
import DifficultySelector from '../components/ui/DifficultySelector';
import { motion, AnimatePresence } from 'framer-motion';


const TeamBattle = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { teams } = useTeams();
  const { addBattleRecord } = useHistory();
  
  const [playerTeam, setPlayerTeam] = useState(null);
  const [opponentTeam, setOpponentTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const [battleStarted, setBattleStarted] = useState(false);
  const [battleEnded, setBattleEnded] = useState(false);
  const [battleWinner, setBattleWinner] = useState(null);
  const [battleLog, setBattleLog] = useState([]);
  const [activePlayerPokemon, setActivePlayerPokemon] = useState(0);
  const [activeOpponentPokemon, setActiveOpponentPokemon] = useState(0);
  const [playerHP, setPlayerHP] = useState([]);
  const [opponentHP, setOpponentHP] = useState([]);
  const [turnInProgress, setTurnInProgress] = useState(false);
  const [showTeamSelector, setShowTeamSelector] = useState(false);
  const [selectedTeamIndex, setSelectedTeamIndex] = useState(0);
  

   // Get difficulty settings
   const { getDifficultyAdjusters } = useDifficulty();
  

  // Parse query parameters
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const teamId = searchParams.get('team');
    
    if (teamId && teams.length > 0) {
      const team = teams.find(t => t.id === parseInt(teamId));
      if (team && team.pokemons.length > 0) {
        setPlayerTeam(team);
        
        // Initialize player HP
        const initialHP = team.pokemons.map(pokemon => {
          const hp = pokemon.stats.find(stat => stat.name === 'hp')?.base_value || 100;
          return hp;
        });
        setPlayerHP(initialHP);
        
        // Generate random opponent team
        generateOpponentTeam(team.pokemons.length);
      } else {
        setShowTeamSelector(true);
      }
    } else {
      setShowTeamSelector(true);
    }
  }, [location, teams]);
  
  // Generate random opponent team
  const generateOpponentTeam = async (teamSize) => {
    try {
      setLoading(true);
      
      // Get a set of random pokemon
      const randomOffset = Math.floor(Math.random() * 800);
      const response = await getPokemonList(teamSize, randomOffset);
      
      // Set opponent team
      setOpponentTeam(response.results);
      
      // Initialize opponent HP
      const initialHP = response.results.map(pokemon => {
        const hp = pokemon.stats.find(stat => stat.name === 'hp')?.base_value || 100;
        return hp;
      });
      setOpponentHP(initialHP);
      
      setLoading(false);
    } catch (error) {
      console.error('Error generating opponent team:', error);
      setBattleLog(prev => [...prev, {
        message: 'Error generating opponent team. Please try again.',
        type: 'error'
      }]);
      setLoading(false);
    }
  };
  
  // Keyboard navigation for team selection
  useEffect(() => {
    if (showTeamSelector && teams.length > 0) {
      const handleKeyDown = (e) => {
        switch (e.key) {
          case 'ArrowUp':
            setSelectedTeamIndex(prev => Math.max(0, prev - 1));
            break;
          case 'ArrowDown':
            setSelectedTeamIndex(prev => Math.min(teams.length - 1, prev + 1));
            break;
          case 'Enter':
            if (teams[selectedTeamIndex] && teams[selectedTeamIndex].pokemons.length > 0) {
              selectTeam(teams[selectedTeamIndex]);
            }
            break;
          default:
            break;
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [showTeamSelector, teams, selectedTeamIndex]);
  
  // Select a team
  const selectTeam = (team) => {
    if (team.pokemons.length === 0) {
      alert('This team has no Pokémon. Please add Pokémon to your team first.');
      return;
    }
    
    setPlayerTeam(team);
    
    // Initialize player HP
    const initialHP = team.pokemons.map(pokemon => {
      const hp = pokemon.stats.find(stat => stat.name === 'hp')?.base_value || 100;
      return hp;
    });
    setPlayerHP(initialHP);
    
    // Generate random opponent team
    generateOpponentTeam(team.pokemons.length);
    
    setShowTeamSelector(false);
  };
  
  // Start battle
  const startBattle = async () => {
    if (!playerTeam || opponentTeam.length === 0) return;
    
    setBattleStarted(true);
    setBattleLog([{
      message: 'THE TEAM BATTLE HAS BEGUN!',
      type: 'info'
    }]);
    
    // Set active Pokémon
    setActivePlayerPokemon(0);
    setActiveOpponentPokemon(0);
  };
  
  // Reset battle
  const resetBattle = () => {
    setBattleStarted(false);
    setBattleEnded(false);
    setBattleWinner(null);
    setBattleLog([]);
    setActivePlayerPokemon(0);
    setActiveOpponentPokemon(0);
    
    // Reset HP
    if (playerTeam) {
      const initialHP = playerTeam.pokemons.map(pokemon => {
        const hp = pokemon.stats.find(stat => stat.name === 'hp')?.base_value || 100;
        return hp;
      });
      setPlayerHP(initialHP);
    }
    
    if (opponentTeam.length > 0) {
      const initialHP = opponentTeam.map(pokemon => {
        const hp = pokemon.stats.find(stat => stat.name === 'hp')?.base_value || 100;
        return hp;
      });
      setOpponentHP(initialHP);
    }
  };
  
   // Simulate the entire battle
   const simulateEntireBattle = async () => {
    if (!playerTeam || opponentTeam.length === 0 || !battleStarted || battleEnded) return;
    
    setTurnInProgress(true);
    
    try {
      // Start simulation
      setBattleLog(prev => [...prev, {
        message: 'SIMULATING BATTLE...',
        type: 'info'
      }]);
      
      // Get difficulty adjusters
      const difficultyAdjusters = getDifficultyAdjusters();
      
      // Wait a bit for UI update
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Create deep copies of the teams to avoid reference issues
      const playerPokemonCopy = JSON.parse(JSON.stringify(playerTeam.pokemons));
      const opponentPokemonCopy = JSON.parse(JSON.stringify(opponentTeam));
      
      // Mark opponent Pokemon for difficulty adjustments
      const opponentTeamWithMeta = opponentPokemonCopy.map(pokemon => ({
        ...pokemon,
        isOpponent: true
      }));
      
      const battleResult = await simulateBattle(playerPokemonCopy, opponentTeamWithMeta, difficultyAdjusters);
      
      // Update battle log
      setBattleLog(prev => [...prev, ...battleResult.log]);
      
      // Initialize new HP arrays
      let newPlayerHP = [...playerHP];
      let newOpponentHP = [...opponentHP];
      
      // Determine which Pokémon are left standing by analyzing battle log
      let lastPlayerPokemonFainted = -1;
      let lastOpponentPokemonFainted = -1;
      
      for (const entry of battleResult.log) {
        if (entry.message && entry.message.includes('fainted')) {
          // Check if a player pokemon fainted
          for (let i = 0; i < playerTeam.pokemons.length; i++) {
            if (entry.message.includes(playerTeam.pokemons[i].name) && entry.message.includes('fainted')) {
              lastPlayerPokemonFainted = i;
              newPlayerHP[i] = 0;
            }
          }
          
          // Check if an opponent pokemon fainted
          for (let i = 0; i < opponentTeam.length; i++) {
            if (entry.message.includes(opponentTeam[i].name) && entry.message.includes('fainted')) {
              lastOpponentPokemonFainted = i;
              newOpponentHP[i] = 0;
            }
          }
        }
      }
      
      // Find the first non-fainted Pokemon for each team
      let newActivePlayerPokemon = 0;
      for (let i = 0; i < newPlayerHP.length; i++) {
        if (newPlayerHP[i] > 0) {
          newActivePlayerPokemon = i;
          break;
        }
      }
      
      let newActiveOpponentPokemon = 0;
      for (let i = 0; i < newOpponentHP.length; i++) {
        if (newOpponentHP[i] > 0) {
          newActiveOpponentPokemon = i;
          break;
        }
      }
      
      // Update state with battle results
      setPlayerHP(newPlayerHP);
      setOpponentHP(newOpponentHP);
      setActivePlayerPokemon(newActivePlayerPokemon);
      setActiveOpponentPokemon(newActiveOpponentPokemon);
      
      // End battle
      endBattle(battleResult.winner);
    } catch (error) {
      console.error('Error simulating battle:', error);
      setBattleLog(prev => [...prev, {
        message: 'BATTLE ERROR OCCURRED: ' + error.message,
        type: 'error'
      }]);
    } finally {
      setTurnInProgress(false);
    }
  };

  // End battle
  const endBattle = (winner) => {
    setBattleEnded(true);
    setBattleWinner(winner);
    
    // Add victory/defeat message
    let resultMessage = '';
    
    if (winner === 'player') {
      resultMessage = 'VICTORY! YOUR TEAM WON!';
    } else if (winner === 'opponent') {
      resultMessage = 'DEFEAT! YOUR TEAM LOST!';
    } else {
      resultMessage = 'THE BATTLE ENDED IN A DRAW!';
    }
    
    setBattleLog(prev => [...prev, {
      message: resultMessage,
      type: winner === 'player' ? 'success' : winner === 'opponent' ? 'error' : 'info'
    }]);
    
    // Save battle record
    const battleRecord = {
      playerTeam: playerTeam.pokemons.map(pokemon => ({
        id: pokemon.id,
        name: pokemon.name,
        level: 50
      })),
      opponentTeam: opponentTeam.map(pokemon => ({
        id: pokemon.id,
        name: pokemon.name,
        level: 50
      })),
      result: winner === 'player' ? 'win' : winner === 'opponent' ? 'loss' : 'draw',
      type: 'team',
      date: new Date().toISOString()
    };
    
    addBattleRecord(battleRecord);
  };
  
  // Get current Pokémon
  const currentPlayerPokemon = playerTeam?.pokemons[activePlayerPokemon];
  const currentOpponentPokemon = opponentTeam[activeOpponentPokemon];
  
  // Calculate HP percentage
  const calculateHPPercentage = (current, max) => {
    if (!max) return 0;
    const percentage = (current / max) * 100;
    return Math.max(0, Math.min(100, percentage));
  };
  
  if (showTeamSelector) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
      >
        <h1 className="text-lg retro-text mb-4">TEAM BATTLE</h1>
        
        {teams.length === 0 ? (
          <motion.div 
            className="retro-dialog p-4 text-center"
            initial={{ y: 20 }}
            animate={{ y: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            <h2 className="text-sm mb-4">NO TEAMS AVAILABLE</h2>
            <p className="text-xs mb-6">
              CREATE A TEAM WITH POKEMON FIRST
            </p>
            <motion.button
              onClick={() => navigate('/teams')}
              className="pixel-btn btn-blue text-xs"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <ArrowLeft size={14} />
              <span>GO TO TEAM BUILDER</span>
            </motion.button>
          </motion.div>
        ) : (
          <div>
            <p className="text-xs mb-4">SELECT A TEAM TO BATTLE WITH:</p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {teams.map((team, index) => (
                <motion.button
                  key={team.id}
                  onClick={() => {
                    selectTeam(team);
                    setSelectedTeamIndex(index);
                  }}
                  disabled={team.pokemons.length === 0}
                  onMouseEnter={() => setSelectedTeamIndex(index)}
                  className={`retro-dialog p-3 text-left ${team.pokemons.length === 0 ? 'opacity-50 cursor-not-allowed' : ''} ${
                    index === selectedTeamIndex ? 'ring-2 ring-retro-yellow' : ''
                  }`}
                  whileHover={{ scale: team.pokemons.length > 0 ? 1.03 : 1 }}
                  whileTap={{ scale: team.pokemons.length > 0 ? 0.97 : 1 }}
                >
                  <h3 className="text-sm mb-1">{team.name}</h3>
                  <p className="text-xs mb-2">
                    {team.pokemons.length}/6 POKEMON
                  </p>
                  
                  {team.pokemons.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {team.pokemons.slice(0, 3).map(pokemon => (
                        <div key={pokemon.id} className="w-8 h-8 bg-gb-lightest">
                          <img
                            src={pokemon.sprites.front_default}
                            alt={pokemon.name}
                            className="w-full h-full object-contain"
                          />
                        </div>
                      ))}
                      {team.pokemons.length > 3 && (
                        <div className="w-8 h-8 bg-retro-dark-blue flex items-center justify-center text-xs">
                          +{team.pokemons.length - 3}
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-retro-gray">NO POKEMON IN TEAM</p>
                  )}
                  
                  {index === selectedTeamIndex && team.pokemons.length > 0 && (
                    <motion.span 
                      className="absolute right-2 bottom-2"
                      animate={{ x: [0, 3, 0] }}
                      transition={{ repeat: Infinity, duration: 1.5 }}
                    >
                      ►
                    </motion.span>
                  )}
                </motion.button>
              ))}
            </div>
            
            <div className="text-box text-xs mt-4">
              <p>USE ARROW KEYS TO NAVIGATE</p>
              <p>PRESS ENTER TO SELECT TEAM</p>
            </div>
          </div>
        )}
      </motion.div>
    );
  }
  
  if (loading) {
    return (
      <motion.div 
        className="retro-dialog flex items-center justify-center h-64"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <div className="text-center">
          <motion.div 
            className="w-8 h-8 border-4 border-retro-light-green border-t-transparent rounded-full mx-auto mb-4"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
          <p className="text-xs">LOADING BATTLE...</p>
        </div>
      </motion.div>
    );
  }
  
  if (!playerTeam || opponentTeam.length === 0) {
    return (
      <motion.div 
        className="retro-dialog text-center py-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <p className="text-lg mb-4">ERROR LOADING TEAM DATA</p>
        <motion.button
          onClick={() => navigate('/teams')}
          className="pixel-btn btn-blue text-xs"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <ArrowLeft size={14} />
          <span>BACK TO TEAM BUILDER</span>
        </motion.button>
      </motion.div>
    );
  }
  
  // Get current Pokémon HP and max HP
  const currentPlayerMaxHP = currentPlayerPokemon?.stats.find(stat => stat.name === 'hp')?.base_value || 100;
  const currentPlayerCurrentHP = playerHP[activePlayerPokemon] || 0;
  
  const currentOpponentMaxHP = currentOpponentPokemon?.stats.find(stat => stat.name === 'hp')?.base_value || 100;
  const currentOpponentCurrentHP = opponentHP[activeOpponentPokemon] || 0;
  
  // Calculate HP percentages
  const playerHPPercentage = calculateHPPercentage(currentPlayerCurrentHP, currentPlayerMaxHP);
  const opponentHPPercentage = calculateHPPercentage(currentOpponentCurrentHP, currentOpponentMaxHP);
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-lg retro-text">TEAM BATTLE</h1>
        
        <motion.button
          onClick={() => setShowTeamSelector(true)}
          className="pixel-btn btn-blue text-xs"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <ArrowLeft size={14} />
          <span>CHANGE TEAM</span>
        </motion.button>
      </div>
      
      {/* Battle Arena */}
      <motion.div 
        className="retro-dialog mb-4"
        initial={{ y: 20 }}
        animate={{ y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
      >
        {/* Team Status */}
        <div className="grid grid-cols-2 gap-2 p-2 bg-retro-dark-blue">
          {/* Player Team */}
          <div>
            <h3 className="text-xs mb-1">{playerTeam.name}</h3>
            <div className="flex flex-wrap gap-1">
              {playerTeam.pokemons.map((pokemon, index) => (
                <motion.div 
                  key={pokemon.id} 
                  className={`relative w-8 h-8 ${
                    playerHP[index] <= 0 ? 'opacity-30 grayscale' : 
                    index === activePlayerPokemon ? 'ring-1 ring-retro-yellow' : ''
                  }`}
                  whileHover={{ scale: 1.2 }}
                  animate={index === activePlayerPokemon ? { y: [0, -3, 0] } : {}}
                  transition={index === activePlayerPokemon ? { 
                    repeat: Infinity, 
                    duration: 1.5 
                  } : {}}
                >
                  <img
                    src={pokemon.sprites.front_default}
                    alt={pokemon.name}
                    className="w-full h-full object-contain bg-gb-lightest"
                  />
                </motion.div>
              ))}
            </div>
          </div>
          
          {/* Opponent Team */}
          <div className="text-right">
            <h3 className="text-xs mb-1">OPPONENT TEAM</h3>
            <div className="flex flex-wrap gap-1 justify-end">
              {opponentTeam.map((pokemon, index) => (
                <motion.div 
                  key={pokemon.id} 
                  className={`relative w-8 h-8 ${
                    opponentHP[index] <= 0 ? 'opacity-30 grayscale' : 
                    index === activeOpponentPokemon ? 'ring-1 ring-retro-red' : ''
                  }`}
                  whileHover={{ scale: 1.2 }}
                  animate={index === activeOpponentPokemon ? { y: [0, -3, 0] } : {}}
                  transition={index === activeOpponentPokemon ? { 
                    repeat: Infinity, 
                    duration: 1.5 
                  } : {}}
                >
                  <img
                    src={pokemon.sprites.front_default}
                    alt={pokemon.name}
                    className="w-full h-full object-contain bg-gb-lightest"
                  />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
        
        {/* Battle Field */}
        <div className="battle-arena relative">
          {/* Opponent Pokemon */}
          <div className="absolute top-2 right-4 sm:right-8">
            <div className="retro-dialog p-2 mb-2 w-36 sm:w-44">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs uppercase truncate">{currentOpponentPokemon?.name}</span>
                <span className="text-xs">Lv.50</span>
              </div>
              
              <div className="hp-bar">
                <motion.div
                  className={`hp-bar-fill ${
                    opponentHPPercentage > 50 ? 'high' : opponentHPPercentage > 20 ? 'medium' : 'low'
                  }`}
                  style={{ width: `${opponentHPPercentage}%` }}
                  initial={{ width: "100%" }}
                  animate={{ width: `${opponentHPPercentage}%` }}
                  transition={{ type: "spring", stiffness: 100, damping: 15 }}
                ></motion.div>
              </div>
              
              <div className="flex justify-between text-xs">
                <span>HP</span>
                <span>{currentOpponentCurrentHP}/{currentOpponentMaxHP}</span>
              </div>
            </div>
            
            <motion.div 
              id="opponent-pokemon"
              animate={battleStarted && !battleEnded ? { x: [0, 5, -5, 0], y: [0, -3, 0] } : {}}
              transition={{ 
                repeat: battleStarted && !battleEnded ? Infinity : 0, 
                duration: 2,
                ease: "easeInOut"
              }}
            >
              <img
                src={currentOpponentPokemon?.sprites.front_default}
                alt={currentOpponentPokemon?.name}
                className="w-20 h-20 sm:w-24 sm:h-24 object-contain"
              />
            </motion.div>
          </div>
          
          {/* Player Pokemon */}
          <div className="absolute bottom-2 left-4 sm:left-8">
            <motion.div 
              id="player-pokemon"
              animate={battleStarted && !battleEnded ? { x: [0, -3, 3, 0], y: [0, -2, 0] } : {}}
              transition={{ 
                repeat: battleStarted && !battleEnded ? Infinity : 0, 
                duration: 1.8,
                ease: "easeInOut"
              }}
            >
              <img
                src={currentPlayerPokemon?.sprites.back_default || currentPlayerPokemon?.sprites.front_default}
                alt={currentPlayerPokemon?.name}
                className="w-20 h-20 sm:w-24 sm:h-24 object-contain transform scaleX(-1)"
              />
            </motion.div>
            
            <div className="retro-dialog p-2 mt-2 w-36 sm:w-44">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs uppercase truncate">{currentPlayerPokemon?.name}</span>
                <span className="text-xs">Lv.50</span>
              </div>
              
              <div className="hp-bar">
                <motion.div
                  className={`hp-bar-fill ${
                    playerHPPercentage > 50 ? 'high' : playerHPPercentage > 20 ? 'medium' : 'low'
                  }`}
                  style={{ width: `${playerHPPercentage}%` }}
                  initial={{ width: "100%" }}
                  animate={{ width: `${playerHPPercentage}%` }}
                  transition={{ type: "spring", stiffness: 100, damping: 15 }}
                ></motion.div>
              </div>
              
              <div className="flex justify-between text-xs">
                <span>HP</span>
                <span>{currentPlayerCurrentHP}/{currentPlayerMaxHP}</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Battle UI */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
          {/* Battle Controls */}
          <div className="retro-menu">
            <div className="pixel-card-header">BATTLE MENU</div>
            
            {!battleStarted ? (
              <>
                <div className="p-2">
                  <DifficultySelector />
                </div>
                <div className="p-2 text-center">
                  <motion.button
                    onClick={startBattle}
                    className="pixel-btn btn-green text-xs"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Zap size={14} />
                    <span>START BATTLE</span>
                  </motion.button>
                </div>
              </>
            ) : battleEnded ? (
              <div className="p-4 text-center">
                <motion.p 
                  className="text-lg mb-4"
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                  {battleWinner === 'player' ? (
                    <span className="text-retro-green">VICTORY!</span>
                  ) : battleWinner === 'opponent' ? (
                    <span className="text-retro-dark-red">DEFEAT!</span>
                  ) : (
                    <span className="text-retro-yellow">DRAW!</span>
                  )}
                </motion.p>
                
                <div className="flex justify-center gap-2">
                  <motion.button
                    onClick={resetBattle}
                    className="pixel-btn btn-blue text-xs"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    REMATCH
                  </motion.button>
                  
                  <motion.button
                    onClick={() => navigate('/history')}
                    className="pixel-btn btn-green text-xs"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Save size={14} />
                    <span>HISTORY</span>
                  </motion.button>
                </div>
              </div>
            ) : (
              <div className="p-2">
                <motion.button
                  onClick={simulateEntireBattle}
                  disabled={turnInProgress}
                  className={`pixel-btn ${
                    turnInProgress
                      ? 'bg-retro-dark-blue cursor-not-allowed'
                      : 'btn-red'
                  } text-xs w-full mb-4`}
                  whileHover={{ scale: turnInProgress ? 1 : 1.02 }}
                  whileTap={{ scale: turnInProgress ? 1 : 0.98 }}
                >
                  <Zap size={14} />
                  <span>{turnInProgress ? 'SIMULATING...' : 'SIMULATE BATTLE'}</span>
                </motion.button>
                
                <div className="flex justify-between text-xs">
                  <div>
                    <p className="mb-1">YOUR TEAM:</p>
                    <p className="text-retro-green">{playerTeam.pokemons.filter((_, i) => playerHP[i] > 0).length}/{playerTeam.pokemons.length} ACTIVE</p>
                  </div>
                  
                  <div className="text-right">
                    <p className="mb-1">OPPONENT:</p>
                    <p className="text-retro-red">{opponentTeam.filter((_, i) => opponentHP[i] > 0).length}/{opponentTeam.length} ACTIVE</p>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* Battle Log */}
          <div className="retro-menu">
            <div className="pixel-card-header">BATTLE LOG</div>
            
            <div className="battle-log">
              <AnimatePresence>
                {battleLog.length === 0 ? (
                  <motion.p 
                    className="text-retro-gray"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    THE BATTLE HAS NOT STARTED YET.
                  </motion.p>
                ) : (
                  <div className="space-y-1">
                    {battleLog.map((entry, index) => {
                      // Determine text color based on entry type
                      let textColor = 'text-retro-white';
                      if (entry.type === 'success') textColor = 'text-retro-green';
                      if (entry.type === 'error') textColor = 'text-retro-dark-red';
                      if (entry.type === 'info') textColor = 'text-retro-light-blue';
                      
                      if (entry.message) {
                        return (
                          <motion.p 
                            key={index} 
                            className={`battle-log-entry ${textColor}`}
                            initial={{ x: -10, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: index * 0.02, duration: 0.2 }}
                          >
                            {entry.message}
                          </motion.p>
                        );
                      }
                      
                      if (entry.attacker && entry.defender) {
                        return (
                          <motion.p 
                            key={index} 
                            className="battle-log-entry"
                            initial={{ x: -10, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: index * 0.02, duration: 0.2 }}
                          >
                            <span className="uppercase">{entry.attacker}</span> used{' '}
                            <span className="text-retro-yellow uppercase">{entry.move.replace('-', ' ')}</span> on{' '}
                            <span className="uppercase">{entry.defender}</span>
                            {entry.damage > 0 ? ` for ${entry.damage} damage!` : '.'}
                            {entry.effectiveness && (
                              <span className={entry.effectiveness.includes('super') ? ' text-retro-green' : ' text-retro-dark-red'}>
                                {' '}{entry.effectiveness}
                              </span>
                            )}
                          </motion.p>
                        );
                      }
                      
                      return null;
                    })}
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </motion.div>
      
      {/* Team Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Player Team */}
        <motion.div 
          className="retro-dialog"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          <div className="pixel-card-header">{playerTeam.name}</div>
          
          <div className="p-2">
            <div className="space-y-1 max-h-48 overflow-y-auto">
              {playerTeam.pokemons.map((pokemon, index) => (
                <motion.div 
                  key={pokemon.id} 
                  className={`flex items-center gap-2 p-1 ${
                    playerHP[index] <= 0 ? 'opacity-50 bg-retro-dark-blue' : 
                    index === activePlayerPokemon ? 'bg-retro-dark-green' : 'bg-retro-dark-blue'
                  }`}
                  whileHover={{ x: 3 }}
                >
                  <img
                    src={pokemon.sprites.front_default}
                    alt={pokemon.name}
                    className={`w-8 h-8 bg-gb-lightest ${playerHP[index] <= 0 ? 'grayscale' : ''}`}
                  />
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center">
                      <span className="text-xs uppercase truncate">{pokemon.name}</span>
                      <span className="text-xs">Lv.50</span>
                    </div>
                    
                    <div className="hp-bar h-1">
                      <motion.div
                        className={`hp-bar-fill ${
                          calculateHPPercentage(playerHP[index], pokemon.stats.find(stat => stat.name === 'hp')?.base_value || 100) > 50 ? 'high' : 
                          calculateHPPercentage(playerHP[index], pokemon.stats.find(stat => stat.name === 'hp')?.base_value || 100) > 20 ? 'medium' : 'low'
                        }`}
                        style={{ width: `${calculateHPPercentage(playerHP[index], pokemon.stats.find(stat => stat.name === 'hp')?.base_value || 100)}%` }}
                        animate={{ width: `${calculateHPPercentage(playerHP[index], pokemon.stats.find(stat => stat.name === 'hp')?.base_value || 100)}%` }}
                        transition={{ type: "spring", stiffness: 100, damping: 15 }}
                      ></motion.div>
                    </div>
                    
                    <div className="flex gap-1 mt-1">
                      {pokemon.types.map(type => (
                        <TypeBadge key={type.name} type={type.name} />
                      ))}
                    </div>
                  </div>
                  
                  {playerHP[index] <= 0 && (
                    <span className="text-xs text-retro-dark-red">FAINTED</span>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
        
        {/* Opponent Team */}
        <motion.div 
          className="retro-dialog"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className="pixel-card-header">OPPONENT TEAM</div>
          
          <div className="p-2">
            <div className="space-y-1 max-h-48 overflow-y-auto">
              {opponentTeam.map((pokemon, index) => (
                <motion.div 
                  key={pokemon.id} 
                  className={`flex items-center gap-2 p-1 ${
                    opponentHP[index] <= 0 ? 'opacity-50 bg-retro-dark-blue' : 
                    index === activeOpponentPokemon ? 'bg-retro-darkest-red' : 'bg-retro-dark-blue'
                  }`}
                  whileHover={{ x: 3 }}
                >
                  <img
                    src={pokemon.sprites.front_default}
                    alt={pokemon.name}
                    className={`w-8 h-8 bg-gb-lightest ${opponentHP[index] <= 0 ? 'grayscale' : ''}`}
                  />
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center">
                      <span className="text-xs uppercase truncate">{pokemon.name}</span>
                      <span className="text-xs">Lv.50</span>
                    </div>
                    
                    <div className="hp-bar h-1">
                      <motion.div
                        className={`hp-bar-fill ${
                          calculateHPPercentage(opponentHP[index], pokemon.stats.find(stat => stat.name === 'hp')?.base_value || 100) > 50 ? 'high' : 
                          calculateHPPercentage(opponentHP[index], pokemon.stats.find(stat => stat.name === 'hp')?.base_value || 100) > 20 ? 'medium' : 'low'
                        }`}
                        style={{ width: `${calculateHPPercentage(opponentHP[index], pokemon.stats.find(stat => stat.name === 'hp')?.base_value || 100)}%` }}
                        animate={{ width: `${calculateHPPercentage(opponentHP[index], pokemon.stats.find(stat => stat.name === 'hp')?.base_value || 100)}%` }}
                        transition={{ type: "spring", stiffness: 100, damping: 15 }}
                      ></motion.div>
                    </div>
                    
                    <div className="flex gap-1 mt-1">
                      {pokemon.types.map(type => (
                        <TypeBadge key={type.name} type={type.name} />
                      ))}
                    </div>
                  </div>
                  
                  {opponentHP[index] <= 0 && (
                    <span className="text-xs text-retro-dark-red">FAINTED</span>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
      
      {/* Controls Help */}
      <div className="text-box text-xs mt-4">
        <p>A: START/SIMULATE BATTLE</p>
        <p>B: CHANGE TEAM</p>
      </div>
    </motion.div>
  );
};

export default TeamBattle;