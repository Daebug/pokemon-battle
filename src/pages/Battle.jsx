import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Zap, Shield, ArrowLeft, RotateCcw, Save, Filter, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { 
  getPokemonByNameOrId, 
  getPokemonList, 
  searchAndFilterPokemon, 
  searchPokemon 
} from '../services/pokeApi';
import { executeTurn, determineFirstAttacker, selectAIMove } from '../services/battleService';
import { useHistory } from '../contexts/HistoryContext';
import { useDifficulty } from '../contexts/DifficultyContext';
import TypeBadge from '../components/ui/TypeBadge';
import DifficultySelector from '../components/ui/DifficultySelector';
import { motion, AnimatePresence } from 'framer-motion';
import { Container, Row, Col, RetroCard } from '../components/layout/ResponsiveLayout';

const Battle = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { addBattleRecord } = useHistory();
  
  const [playerPokemon, setPlayerPokemon] = useState(null);
  const [opponentPokemon, setOpponentPokemon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [battleStarted, setBattleStarted] = useState(false);
  const [battleEnded, setBattleEnded] = useState(false);
  const [battleWinner, setBattleWinner] = useState(null);
  const [battleLog, setBattleLog] = useState([]);
  const [playerHP, setPlayerHP] = useState(0);
  const [opponentHP, setOpponentHP] = useState(0);
  const [playerMoves, setPlayerMoves] = useState([]);
  const [selectedMove, setSelectedMove] = useState(null);
  const [turnInProgress, setTurnInProgress] = useState(false);
  const [showPokemonSelector, setShowPokemonSelector] = useState(false);
  const [availablePokemon, setAvailablePokemon] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedPokemonIndex, setSelectedPokemonIndex] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [selectedType, setSelectedType] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Get difficulty settings
  const { getDifficultyAdjusters } = useDifficulty();

  // Pokemon types for filtering
  const pokemonTypes = [
    'all', 'normal', 'fire', 'water', 'electric', 'grass', 'ice', 
    'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug',
    'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'
  ];

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 500);
    
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Load Pokemon when search or filter changes
  useEffect(() => {
    if (showPokemonSelector) {
      loadPokemon();
    }
  }, [showPokemonSelector, debouncedSearch, selectedType, currentPage]);

  // Parse query parameters
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const pokemonId = searchParams.get('pokemon');
    
    if (pokemonId) {
      loadPlayerPokemon(pokemonId);
    } else {
      setShowPokemonSelector(true);
      // Initial load with pagination
      setCurrentPage(1);
    }
  }, [location]);
  
  // Load player's pokemon
  const loadPlayerPokemon = async (id) => {
    try {
      setLoading(true);
      const pokemon = await getPokemonByNameOrId(id);
      setPlayerPokemon(pokemon);
      
      // Set player HP
      const hp = pokemon.stats.find(stat => stat.name === 'hp')?.base_value || 100;
      setPlayerHP(hp);
      
      // Get moves with details
      setPlayerMoves(pokemon.moves.slice(0, 4));
      
      // Load random opponent
      loadRandomOpponent();
    } catch (error) {
      console.error('Error loading player Pokemon:', error);
      setBattleLog(prev => [...prev, {
        message: 'Error loading Pokémon. Please try again.',
        type: 'error'
      }]);
    }
  };
  
  // Load random opponent pokemon
  const loadRandomOpponent = async () => {
    try {
      // Get random pokemon ID (1-898)
      const randomId = Math.floor(Math.random() * 898) + 1;
      const pokemon = await getPokemonByNameOrId(randomId);
      setOpponentPokemon(pokemon);
      
      // Set opponent HP
      const hp = pokemon.stats.find(stat => stat.name === 'hp')?.base_value || 100;
      setOpponentHP(hp);
      
      setLoading(false);
    } catch (error) {
      console.error('Error loading opponent Pokemon:', error);
      setBattleLog(prev => [...prev, {
        message: 'Error loading opponent. Please try again.',
        type: 'error'
      }]);
      setLoading(false);
    }
  };
  
  // Load pokemon with search and filter
  const loadPokemon = async () => {
    try {
      setSearchLoading(true);
      
      const ITEMS_PER_PAGE = 12;
      const offset = (currentPage - 1) * ITEMS_PER_PAGE;
      
      // Use searchAndFilterPokemon for both search and type filtering
      const response = await searchAndFilterPokemon(
        debouncedSearch,
        selectedType,
        ITEMS_PER_PAGE,
        offset
      );
      
      setAvailablePokemon(response.results);
      setTotalCount(response.count);
      setTotalPages(Math.ceil(response.count / ITEMS_PER_PAGE));
      
      // Reset selected index when loading new pokemon
      setSelectedPokemonIndex(0);
    } catch (error) {
      console.error('Error loading Pokemon:', error);
    } finally {
      setSearchLoading(false);
    }
  };
  
  // Handle keyboard navigation for Pokemon selection
  useEffect(() => {
    if (showPokemonSelector && availablePokemon.length > 0) {
      const handleKeyDown = (e) => {
        const pokemonCount = availablePokemon.length;
        if (pokemonCount === 0) return;

        // Calculate column count based on screen width
        const cols = window.innerWidth >= 1024 ? 3 : 
                    window.innerWidth >= 768 ? 2 : 1;
        
        switch (e.key) {
          case 'ArrowUp':
            setSelectedPokemonIndex(prev => Math.max(0, prev - cols));
            break;
          case 'ArrowDown':
            setSelectedPokemonIndex(prev => Math.min(pokemonCount - 1, prev + cols));
            break;
          case 'ArrowLeft':
            setSelectedPokemonIndex(prev => Math.max(0, prev - 1));
            break;
          case 'ArrowRight':
            setSelectedPokemonIndex(prev => Math.min(pokemonCount - 1, prev + 1));
            break;
          case 'Enter':
            if (availablePokemon[selectedPokemonIndex]) {
              selectPokemon(availablePokemon[selectedPokemonIndex]);
            }
            break;
          case 'PageUp':
            handlePageChange(currentPage - 1);
            break;
          case 'PageDown':
            handlePageChange(currentPage + 1);
            break;
          default:
            break;
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [showPokemonSelector, availablePokemon, selectedPokemonIndex, currentPage, totalPages]);
  
  // Start battle
  const startBattle = () => {
    if (!playerPokemon || !opponentPokemon) return;
    
    setBattleStarted(true);
    setBattleLog([{
      message: `A wild ${opponentPokemon.name} appeared!`,
      type: 'info'
    }, {
      message: `Go, ${playerPokemon.name}!`,
      type: 'info'
    }]);
  };
  
  // Reset battle
  const resetBattle = () => {
    setBattleStarted(false);
    setBattleEnded(false);
    setBattleWinner(null);
    setBattleLog([]);
    setSelectedMove(null);
    
    // Reset HP
    if (playerPokemon) {
      const hp = playerPokemon.stats.find(stat => stat.name === 'hp')?.base_value || 100;
      setPlayerHP(hp);
    }
    
    if (opponentPokemon) {
      const hp = opponentPokemon.stats.find(stat => stat.name === 'hp')?.base_value || 100;
      setOpponentHP(hp);
    }
  };
  
  // Select a move
  const selectMove = (move) => {
    if (turnInProgress || battleEnded) return;
    setSelectedMove(move);
    executeBattleTurn(move);
  };
  
  // Execute a battle turn
  const executeBattleTurn = async (playerMove) => {
    if (!playerPokemon || !opponentPokemon || battleEnded) return;
    
    setTurnInProgress(true);
    
    // Get difficulty adjusters
    const difficultyAdjusters = getDifficultyAdjusters();
    
    // Mark opponent Pokemon for difficulty adjustments
    const opponentPokemonWithMeta = {
      ...opponentPokemon,
      isOpponent: true
    };
    
    // Get an AI move for the opponent based on difficulty
    const opponentMove = await selectAIMove(opponentPokemonWithMeta, playerPokemon, difficultyAdjusters);
    
    // Determine who goes first
    const firstAttacker = determineFirstAttacker(playerPokemon, opponentPokemonWithMeta);
    const isPlayerFirst = firstAttacker.id === playerPokemon.id;
    
    // Execute the turn
    try {
      const turnResult = await executeTurn(
        playerPokemon,
        opponentPokemonWithMeta,
        playerMove.name,
        opponentMove.name,
        difficultyAdjusters
      );
      
      // Update battle log
      setBattleLog(prev => [...prev, ...turnResult.battleLog]);
      
      // Update HP
      const newPlayerHP = Math.max(0, playerHP - turnResult.defenderDamage);
      const newOpponentHP = Math.max(0, opponentHP - turnResult.attackerDamage);
      
      // Animation delay
      if (isPlayerFirst) {
        await animateDamage('opponent', turnResult.attackerDamage);
        setOpponentHP(newOpponentHP);
        
        if (newOpponentHP > 0) {
          await animateDamage('player', turnResult.defenderDamage);
          setPlayerHP(newPlayerHP);
        }
      } else {
        await animateDamage('player', turnResult.defenderDamage);
        setPlayerHP(newPlayerHP);
        
        if (newPlayerHP > 0) {
          await animateDamage('opponent', turnResult.attackerDamage);
          setOpponentHP(newOpponentHP);
        }
      }
      
      // Check for battle end
      if (newPlayerHP <= 0 || newOpponentHP <= 0) {
        const winner = newPlayerHP <= 0 ? 'opponent' : 'player';
        endBattle(winner);
      }
    } catch (error) {
      console.error('Error during battle turn:', error);
      setBattleLog(prev => [...prev, {
        message: 'An error occurred during the battle.',
        type: 'error'
      }]);
    } finally {
      setTurnInProgress(false);
      setSelectedMove(null);
    }
  };
      
  // Animate damage
  const animateDamage = (target, damage) => {
    return new Promise(resolve => {
      // Apply shake animation
      const element = document.getElementById(`${target}-pokemon`);
      if (element) {
        element.classList.add('battle-shake');
        
        // Remove animation class after animation completes
        setTimeout(() => {
          element.classList.remove('battle-shake');
          resolve();
        }, 500);
      } else {
        resolve();
      }
    });
  };
  
  // End battle
  const endBattle = (winner) => {
    setBattleEnded(true);
    setBattleWinner(winner);
    
    const winMessage = winner === 'player' 
      ? `${opponentPokemon.name} fainted! You won the battle!`
      : `${playerPokemon.name} fainted! You lost the battle.`;
    
    setBattleLog(prev => [...prev, {
      message: winMessage,
      type: winner === 'player' ? 'success' : 'error'
    }]);
    
    // Save battle record
    const battleRecord = {
      playerTeam: [{
        id: playerPokemon.id,
        name: playerPokemon.name,
        level: 50
      }],
      opponentTeam: [{
        id: opponentPokemon.id,
        name: opponentPokemon.name,
        level: 50
      }],
      result: winner === 'player' ? 'win' : 'loss',
      type: 'single',
      turns: battleLog.length,
      date: new Date().toISOString()
    };
    
    addBattleRecord(battleRecord);
  };
  
  // Calculate HP percentage
  const calculateHPPercentage = (current, max) => {
    if (!max) return 0;
    const percentage = (current / max) * 100;
    return Math.max(0, Math.min(100, percentage));
  };
  
  // Select pokemon from the selector
  const selectPokemon = (pokemon) => {
    loadPlayerPokemon(pokemon.id);
    setShowPokemonSelector(false);
  };

  // Handle page change for pagination
  const handlePageChange = (newPage) => {
    if (newPage > 0 && newPage <= totalPages) {
      setCurrentPage(newPage);
      setSelectedPokemonIndex(0);
    }
  };

  // Handle type filter
  const handleTypeFilter = (type) => {
    setSelectedType(type);
    setCurrentPage(1);
  };

  // Reset all filters
  const resetFilters = () => {
    setSearchTerm('');
    setDebouncedSearch('');
    setSelectedType('');
    setCurrentPage(1);
  };
  
  if (showPokemonSelector) {
    return (
      <Container>
        <RetroCard title="CHOOSE YOUR POKÉMON">
          {/* Search and Filter Section */}
          <div className="mb-4">
            <div className="flex flex-col sm:flex-row gap-2 mb-2">
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-2 flex items-center pointer-events-none">
                  <Search size={14} className="text-retro-gray" />
                </div>
                <input
                  type="text"
                  placeholder="SEARCH POKEMON..."
                  className="w-full pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <motion.button
                onClick={() => setShowFilters(!showFilters)}
                className="pixel-btn btn-blue text-xs py-1 px-2 flex items-center gap-1"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Filter size={14} />
                <span>{showFilters ? 'HIDE FILTERS' : 'SHOW FILTERS'}</span>
              </motion.button>
            </div>
            
            <AnimatePresence>
              {showFilters && (
                <motion.div 
                  className="mt-2"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="text-xs mb-1">FILTER BY TYPE:</div>
                  <div className="flex flex-wrap gap-1">
                    {pokemonTypes.map((type) => (
                      <motion.button
                        key={type}
                        onClick={() => handleTypeFilter(type)}
                        className={`text-xs px-2 py-1 ${
                          selectedType === type
                            ? 'bg-retro-green text-retro-black'
                            : 'bg-retro-dark-green text-retro-light-green'
                        }`}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        {type.toUpperCase()}
                      </motion.button>
                    ))}
                  </div>

                  {(debouncedSearch || selectedType !== '') && (
                    <div className="mt-2 flex justify-end">
                      <motion.button
                        onClick={resetFilters}
                        className="text-xs text-retro-light-blue hover:text-retro-yellow"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        RESET FILTERS
                      </motion.button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          {/* Results count */}
          {!searchLoading && (
            <div className="text-xs mb-2">
              {totalCount > 0 ? (
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  FOUND {totalCount} POKEMON 
                  {debouncedSearch && ` MATCHING "${debouncedSearch}"`} 
                  {selectedType && selectedType !== 'all' && ` WITH TYPE ${selectedType.toUpperCase()}`}
                </motion.p>
              ) : (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  NO POKEMON FOUND WITH CURRENT FILTERS
                </motion.p>
              )}
            </div>
          )}
          
          {searchLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 animate-pulse">
              {[...Array(12)].map((_, i) => (
                <div key={i} className="h-16 bg-retro-dark-blue"></div>
              ))}
            </div>
          ) : availablePokemon.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm mb-4">NO POKEMON FOUND</p>
              <motion.button
                onClick={resetFilters}
                className="pixel-btn btn-blue text-xs"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                RESET FILTERS
              </motion.button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
              {availablePokemon.map((pokemon, index) => (
                <motion.button
                  key={pokemon.id}
                  onClick={() => selectPokemon(pokemon)}
                  className={`retro-dialog p-2 flex items-center ${index === selectedPokemonIndex ? 'ring-2 ring-retro-yellow' : ''}`}
                  onMouseEnter={() => setSelectedPokemonIndex(index)}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                >
                  <img
                    src={pokemon.sprites.front_default}
                    alt={pokemon.name}
                    className="w-10 h-10 object-contain bg-gb-lightest"
                  />
                  <div className="ml-2 text-left">
                    <h3 className="text-xs uppercase truncate">{pokemon.name}</h3>
                    <div className="flex gap-1 mt-1 flex-wrap">
                      {pokemon.types.map(type => (
                        <TypeBadge key={type.name} type={type.name} />
                      ))}
                    </div>
                  </div>
                  {index === selectedPokemonIndex && (
                    <motion.span 
                      className="ml-auto"
                      animate={{ x: [0, 3, 0] }}
                      transition={{ repeat: Infinity, duration: 1.5 }}
                    >
                      ►
                    </motion.span>
                  )}
                </motion.button>
              ))}
            </div>
          )}
          
          {/* Pagination */}
          {totalPages > 1 && !searchLoading && (
            <div className="mt-4 flex justify-center">
              <div className="flex items-center gap-2">
                <motion.button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className={`pixel-btn ${
                    currentPage === 1
                      ? 'bg-retro-dark-blue text-retro-gray cursor-not-allowed'
                      : 'btn-blue'
                  } text-xs py-1 px-2`}
                  whileHover={{ scale: currentPage === 1 ? 1 : 1.05 }}
                  whileTap={{ scale: currentPage === 1 ? 1 : 0.95 }}
                >
                  <ChevronLeft size={14} />
                  <span className="hidden sm:inline">PREV</span>
                </motion.button>
                
                <div className="px-2 text-sm">
                  PAGE {currentPage}/{totalPages}
                </div>
                
                <motion.button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                  className={`pixel-btn ${
                    currentPage >= totalPages
                      ? 'bg-retro-dark-blue text-retro-gray cursor-not-allowed'
                      : 'btn-blue'
                  } text-xs py-1 px-2`}
                  whileHover={{ scale: currentPage >= totalPages ? 1 : 1.05 }}
                  whileTap={{ scale: currentPage >= totalPages ? 1 : 0.95 }}
                >
                  <span className="hidden sm:inline">NEXT</span>
                  <ChevronRight size={14} />
                </motion.button>
              </div>
            </div>
          )}
          
          <div className="text-box text-xs mt-4">
            <p>USE ARROW KEYS TO NAVIGATE</p>
            <p>PRESS ENTER TO SELECT</p>
            <p>PAGE UP/DOWN TO CHANGE PAGES</p>
          </div>
        </RetroCard>
      </Container>
    );
  }
  
  if (loading) {
    return (
      <div className="retro-dialog flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-retro-light-green border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-sm">LOADING BATTLE...</p>
        </div>
      </div>
    );
  }
  
  if (!playerPokemon || !opponentPokemon) {
    return (
      <div className="retro-dialog text-center py-8">
        <p className="text-lg mb-4">ERROR LOADING POKÉMON</p>
        <button
          onClick={() => navigate('/pokedex')}
          className="pixel-btn btn-blue"
        >
          <ArrowLeft size={14} />
          <span>BACK TO POKÉDEX</span>
        </button>
      </div>
    );
  }
  
  // Get max HP values
  const playerMaxHP = playerPokemon.stats.find(stat => stat.name === 'hp')?.base_value || 100;
  const opponentMaxHP = opponentPokemon.stats.find(stat => stat.name === 'hp')?.base_value || 100;
  
  // Calculate HP percentages
  const playerHPPercentage = calculateHPPercentage(playerHP, playerMaxHP);
  const opponentHPPercentage = calculateHPPercentage(opponentHP, opponentMaxHP);
  
  return (
    <Container fluid>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-lg retro-text">BATTLE ARENA</h1>
        
        <button
          onClick={() => navigate('/pokedex')}
          className="pixel-btn btn-blue text-xs"
        >
          <ArrowLeft size={14} />
          <span>BACK</span>
        </button>
      </div>
      
      {/* Battle Arena */}
      <RetroCard className="mb-4">
        {/* Battle Field */}
        <div className="battle-arena relative">
          {/* Opponent Pokemon */}
          <div className="absolute top-2 right-4 sm:right-8">
            <div className="retro-dialog p-2 mb-2 w-36 sm:w-48">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs uppercase truncate">{opponentPokemon.name}</span>
                <span className="text-xs">Lv.50</span>
              </div>
              
              <div className="hp-bar">
                <motion.div
                  className={`hp-bar-fill ${
                    opponentHPPercentage > 50 ? 'high' : opponentHPPercentage > 20 ? 'medium' : 'low'
                  }`}
                  style={{ width: `${opponentHPPercentage}%` }}
                  animate={{ width: `${opponentHPPercentage}%` }}
                  transition={{ type: "spring", stiffness: 100, damping: 15 }}
                ></motion.div>
              </div>
              
              <div className="flex justify-between text-xs">
                <span>HP</span>
                <span>{opponentHP}/{opponentMaxHP}</span>
              </div>
            </div>
            
            <motion.div 
              id="opponent-pokemon"
              className="transform transition-transform"
              animate={battleStarted && !battleEnded ? { y: [0, -3, 0] } : {}}
              transition={{ repeat: Infinity, duration: 1.5 }}
            >
              <img
                src={opponentPokemon.sprites.front_default}
                alt={opponentPokemon.name}
                className="w-20 h-20 sm:w-24 sm:h-24 object-contain"
              />
            </motion.div>
          </div>
          
          {/* Player Pokemon */}
          <div className="absolute bottom-2 left-4 sm:left-8">
            <motion.div 
              id="player-pokemon"
              className="transform transition-transform"
              animate={battleStarted && !battleEnded ? { y: [0, -3, 0] } : {}}
              transition={{ repeat: Infinity, duration: 1.8 }}
            >
              <img
                src={playerPokemon.sprites.back_default || playerPokemon.sprites.front_default}
                alt={playerPokemon.name}
                className="w-20 h-20 sm:w-24 sm:h-24 object-contain transform scaleX(-1)"
              />
            </motion.div>
            
            <div className="retro-dialog p-2 mt-2 w-36 sm:w-48">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs uppercase truncate">{playerPokemon.name}</span>
                <span className="text-xs">Lv.50</span>
              </div>
              
              <div className="hp-bar">
                <motion.div
                  className={`hp-bar-fill ${
                    playerHPPercentage > 50 ? 'high' : playerHPPercentage > 20 ? 'medium' : 'low'
                  }`}
                  style={{ width: `${playerHPPercentage}%` }}
                  animate={{ width: `${playerHPPercentage}%` }}
                  transition={{ type: "spring", stiffness: 100, damping: 15 }}
                ></motion.div>
              </div>
              
              <div className="flex justify-between text-xs">
                <span>HP</span>
                <span>{playerHP}/{playerMaxHP}</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Battle UI */}
        <Row className="gap-4 p-4">
          {/* Move Selection */}
          <Col xs={12} md={6}>
            <div className="retro-menu h-full">
              <div className="pixel-card-header">MOVES</div>
              
              {!battleStarted ? (
                <>
                  <div className="p-4">
                    <DifficultySelector />
                  </div>
                  <div className="p-4 text-center">
                    <motion.button
                      onClick={startBattle}
                      className="pixel-btn btn-green"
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
                    className="text-lg mb-4 retro-text"
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  >
                    {battleWinner === 'player' ? 'VICTORY!' : 'DEFEAT!'}
                  </motion.p>
                  
                  <div className="flex gap-2 justify-center">
                    <motion.button
                      onClick={resetBattle}
                      className="pixel-btn btn-blue"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <RotateCcw size={14} />
                      <span>BATTLE AGAIN</span>
                    </motion.button>
                    
                    <motion.button
                      onClick={() => setShowPokemonSelector(true)}
                      className="pixel-btn btn-green"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Search size={14} />
                      <span>NEW POKEMON</span>
                    </motion.button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-1 p-1">
                  {playerMoves.map((move, index) => (
                    <motion.button
                      key={index}
                      onClick={() => selectMove(move)}
                      disabled={turnInProgress}
                      className={`retro-menu-item ${
                        turnInProgress
                          ? 'opacity-50 cursor-not-allowed'
                          : ''
                      } ${selectedMove === move ? 'active' : ''}`}
                      whileHover={{ scale: turnInProgress ? 1 : 1.03 }}
                      whileTap={{ scale: turnInProgress ? 1 : 0.97 }}
                    >
                      <div className="text-xs uppercase">{move.name.replace('-', ' ')}</div>
                    </motion.button>
                  ))}
                </div>
              )}
            </div>
          </Col>
          
          {/* Battle Log */}
          <Col xs={12} md={6}>
            <div className="retro-menu h-full">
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
          </Col>
        </Row>
      </RetroCard>
      
      {/* Controls Help */}
      <div className="text-box text-xs">
        <p>A: SELECT MOVE</p>
        <p>B: GO BACK</p>
        <p>START: CHANGE POKEMON</p>
      </div>
    </Container>
  );
};

export default Battle;