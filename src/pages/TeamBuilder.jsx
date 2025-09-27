import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash, Pencil, X, Check, Zap, Users } from 'lucide-react';
import { useTeams } from '../contexts/TeamsContext';
import { getPokemonList, searchPokemon } from '../services/pokeApi';
import TypeBadge from '../components/ui/TypeBadge';
import { motion, AnimatePresence } from 'framer-motion';

const TeamBuilder = () => {
  const { teams, createTeam, deleteTeam, addPokemonToTeam, removePokemonFromTeam } = useTeams();
  
  const [activeTeamId, setActiveTeamId] = useState(null);
  const [isCreatingTeam, setIsCreatingTeam] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [editingTeamId, setEditingTeamId] = useState(null);
  const [editingTeamName, setEditingTeamName] = useState('');
  const [showPokemonSelector, setShowPokemonSelector] = useState(false);
  const [availablePokemon, setAvailablePokemon] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedPokemonIndex, setSelectedPokemonIndex] = useState(0);
  const [selectedTeamIndex, setSelectedTeamIndex] = useState(0);
  
  const ITEMS_PER_PAGE = 12;
  
  // Set the first team as active if none selected
  useEffect(() => {
    if (teams.length > 0 && !activeTeamId) {
      setActiveTeamId(teams[0].id);
    }
  }, [teams, activeTeamId]);
  
  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(1); // Reset to first page on new search
    }, 500);
    
    return () => clearTimeout(timer);
  }, [searchTerm]);
  
  // Load Pokemon for selector
  useEffect(() => {
    if (showPokemonSelector) {
      loadPokemon();
    }
  }, [showPokemonSelector, currentPage, debouncedSearch]);

  // Keyboard navigation for Pokemon selector
  useEffect(() => {
    if (showPokemonSelector) {
      const handleKeyDown = (e) => {
        const pokemonCount = availablePokemon.length;
        if (pokemonCount === 0) return;

        const columns = window.innerWidth >= 768 ? 3 : 
                        window.innerWidth >= 480 ? 2 : 1;

        switch (e.key) {
          case 'ArrowUp':
            setSelectedPokemonIndex(prev => Math.max(0, prev - columns));
            break;
          case 'ArrowDown':
            setSelectedPokemonIndex(prev => Math.min(pokemonCount - 1, prev + columns));
            break;
          case 'ArrowLeft':
            setSelectedPokemonIndex(prev => Math.max(0, prev - 1));
            break;
          case 'ArrowRight':
            setSelectedPokemonIndex(prev => Math.min(pokemonCount - 1, prev + 1));
            break;
          case 'Enter':
            if (availablePokemon[selectedPokemonIndex]) {
              handleAddPokemon(availablePokemon[selectedPokemonIndex]);
            }
            break;
          case 'Escape':
            setShowPokemonSelector(false);
            break;
          default:
            break;
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [showPokemonSelector, availablePokemon, selectedPokemonIndex]);

  // Keyboard navigation for team selection
  useEffect(() => {
    if (!showPokemonSelector && teams.length > 0) {
      const handleKeyDown = (e) => {
        switch (e.key) {
          case 'ArrowUp':
            setSelectedTeamIndex(prev => Math.max(0, prev - 1));
            if (teams[Math.max(0, selectedTeamIndex - 1)]) {
              setActiveTeamId(teams[Math.max(0, selectedTeamIndex - 1)].id);
            }
            break;
          case 'ArrowDown':
            setSelectedTeamIndex(prev => Math.min(teams.length - 1, prev + 1));
            if (teams[Math.min(teams.length - 1, selectedTeamIndex + 1)]) {
              setActiveTeamId(teams[Math.min(teams.length - 1, selectedTeamIndex + 1)].id);
            }
            break;
          default:
            break;
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [showPokemonSelector, teams, selectedTeamIndex]);
  
  const loadPokemon = async () => {
    try {
      setLoading(true);
      
      if (debouncedSearch) {
        // Search functionality
        const results = await searchPokemon(debouncedSearch, ITEMS_PER_PAGE);
        setAvailablePokemon(results);
        setTotalPages(Math.ceil(results.length / ITEMS_PER_PAGE));
      } else {
        // Regular pagination
        const offset = (currentPage - 1) * ITEMS_PER_PAGE;
        const response = await getPokemonList(ITEMS_PER_PAGE, offset);
        setAvailablePokemon(response.results);
        setTotalPages(Math.ceil(response.count / ITEMS_PER_PAGE));
      }
    } catch (error) {
      console.error("Failed to load Pokémon data:", error);
    } finally {
      setLoading(false);
    }
  };
  
  // Get active team
  const activeTeam = teams.find(team => team.id === activeTeamId) || null;
  
  // Create a new team
  const handleCreateTeam = () => {
    if (newTeamName.trim() === '') return;
    
    const teamId = createTeam(newTeamName.trim());
    setActiveTeamId(teamId);
    setNewTeamName('');
    setIsCreatingTeam(false);
  };
  
  // Delete a team
  const handleDeleteTeam = (teamId) => {
    const confirmed = window.confirm('Are you sure you want to delete this team?');
    if (!confirmed) return;
    
    deleteTeam(teamId);
    
    // If active team was deleted, set another team as active
    if (activeTeamId === teamId) {
      const remainingTeams = teams.filter(team => team.id !== teamId);
      if (remainingTeams.length > 0) {
        setActiveTeamId(remainingTeams[0].id);
      } else {
        setActiveTeamId(null);
      }
    }
  };
  
  // Start editing team name
  const handleStartEditTeam = (team) => {
    setEditingTeamId(team.id);
    setEditingTeamName(team.name);
  };
  
  // Save edited team name
  const handleSaveTeamName = () => {
    if (editingTeamName.trim() === '') return;
    
    const updatedTeams = teams.map(team => {
      if (team.id === editingTeamId) {
        return { ...team, name: editingTeamName.trim() };
      }
      return team;
    });
    
    // Save updated teams to localStorage
    localStorage.setItem('pokemon-teams', JSON.stringify(updatedTeams));
    
    setEditingTeamId(null);
    setEditingTeamName('');
  };
  
  // Add Pokemon to team
  const handleAddPokemon = (pokemon) => {
    if (!activeTeamId) return;
    
    addPokemonToTeam(activeTeamId, pokemon);
    setShowPokemonSelector(false);
  };
  
  // Remove Pokemon from team
  const handleRemovePokemon = (pokemonId) => {
    if (!activeTeamId) return;
    
    removePokemonFromTeam(activeTeamId, pokemonId);
  };
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="overflow-hidden"
    >
      <h1 className="text-lg retro-text mb-4">TEAM BUILDER</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Team Sidebar */}
        <div className="lg:col-span-1">
          <motion.div 
            className="retro-menu"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <div className="pixel-card-header flex justify-between items-center">
              <h2 className="text-xs">MY TEAMS</h2>
              
              {isCreatingTeam ? (
                <motion.button
                  onClick={() => setIsCreatingTeam(false)}
                  className="text-retro-light-blue hover:text-retro-white"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <X size={14} />
                </motion.button>
              ) : (
                <motion.button
                  onClick={() => setIsCreatingTeam(true)}
                  className="text-retro-light-blue hover:text-retro-white"
                  title="Create New Team"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <Plus size={14} />
                </motion.button>
              )}
            </div>
            
            {/* Create Team Form */}
            <AnimatePresence>
              {isCreatingTeam && (
                <motion.div 
                  className="p-2 bg-retro-dark-blue"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="TEAM NAME"
                      value={newTeamName}
                      onChange={(e) => setNewTeamName(e.target.value)}
                      className="flex-1"
                      autoFocus
                    />
                    
                    <motion.button
                      onClick={handleCreateTeam}
                      disabled={newTeamName.trim() === ''}
                      className={`pixel-btn ${
                        newTeamName.trim() === ''
                          ? 'bg-retro-dark-blue cursor-not-allowed'
                          : 'btn-green'
                      } text-xs py-1 px-2`}
                      whileHover={{ scale: newTeamName.trim() === '' ? 1 : 1.1 }}
                      whileTap={{ scale: newTeamName.trim() === '' ? 1 : 0.9 }}
                    >
                      <Check size={14} />
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            
            {/* Team List */}
            <div className="max-h-80 overflow-y-auto">
              {teams.length === 0 ? (
                <motion.div 
                  className="p-4 text-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  <p className="text-xs mb-2">NO TEAMS CREATED</p>
                  <p className="text-xs">PRESS + TO CREATE TEAM</p>
                </motion.div>
              ) : (
                <div>
                  {teams.map((team, index) => (
                    <motion.button
                      key={team.id}
                      onClick={() => {
                        setActiveTeamId(team.id);
                        setSelectedTeamIndex(index);
                      }}
                      className={`retro-menu-item flex items-center justify-between w-full ${
                        activeTeamId === team.id ? 'active' : ''
                      }`}
                      onMouseEnter={() => setSelectedTeamIndex(index)}
                      whileHover={{ x: 3 }}
                    >
                      <div className="flex-1 text-left overflow-hidden">
                        {editingTeamId === team.id ? (
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={editingTeamName}
                              onChange={(e) => setEditingTeamName(e.target.value)}
                              className="flex-1"
                              autoFocus
                            />
                            
                            <motion.div
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSaveTeamName();
                              }}
                              className="pixel-btn btn-green text-xs py-0 px-1 cursor-pointer"
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              role="button"
                              tabIndex={0}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  handleSaveTeamName();
                                }
                              }}
                            >
                              <Check size={12} />
                            </motion.div>
                          </div>
                        ) : (
                          <div>
                            <div className="text-xs truncate">{team.name}</div>
                            <div className="text-xs text-retro-gray">{team.pokemons.length}/6</div>
                          </div>
                        )}
                      </div>
                      
                      {activeTeamId === team.id && editingTeamId !== team.id && (
                        <div className="flex gap-1">
                          <motion.div
                            onClick={(e) => {
                              e.stopPropagation();
                              handleStartEditTeam(team);
                            }}
                            className="text-xs text-retro-gray hover:text-retro-white cursor-pointer"
                            title="Edit Team Name"
                            whileHover={{ scale: 1.2 }}
                            whileTap={{ scale: 0.8 }}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                e.stopPropagation();
                                handleStartEditTeam(team);
                              }
                            }}
                          >
                            <Pencil size={12} />
                          </motion.div>

                          <motion.div
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteTeam(team.id);
                            }}
                            className="text-xs text-retro-gray hover:text-retro-dark-red cursor-pointer"
                            title="Delete Team"
                            whileHover={{ scale: 1.2 }}
                            whileTap={{ scale: 0.8 }}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                e.stopPropagation();
                                handleDeleteTeam(team.id);
                              }
                            }}
                          >
                            <Trash size={12} />
                          </motion.div>
                        </div>
                      )}
                    </motion.button>
                  ))}
                </div>
              )}
            </div>
            
            {/* Battle Button */}
            {teams.length > 0 && activeTeam && activeTeam.pokemons.length > 0 && (
              <div className="p-2">
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    to={`/team-battle?team=${activeTeamId}`}
                    className="pixel-btn btn-red w-full text-xs"
                  >
                    <Zap size={14} />
                    <span>BATTLE WITH TEAM</span>
                  </Link>
                </motion.div>
              </div>
            )}
          </motion.div>
        </div>
        
        {/* Team Content */}
        <div className="lg:col-span-2">
          {!activeTeam ? (
            <motion.div 
              className="retro-dialog p-4 text-center"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              <h3 className="text-sm mb-4">NO TEAM SELECTED</h3>
              <p className="text-xs mb-4">
                {teams.length === 0
                  ? "YOU HAVEN'T CREATED ANY TEAMS"
                  : "SELECT A TEAM FROM THE SIDEBAR"}
              </p>
              
              {teams.length === 0 && (
                <motion.button
                  onClick={() => setIsCreatingTeam(true)}
                  className="pixel-btn btn-blue text-xs"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Plus size={14} />
                  <span>CREATE TEAM</span>
                </motion.button>
              )}
            </motion.div>
          ) : (
            <motion.div 
              className="retro-dialog"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              <div className="pixel-card-header flex justify-between items-center">
                <div className="overflow-hidden">
                  <h3 className="text-sm truncate">{activeTeam.name}</h3>
                  <p className="text-xs">{activeTeam.pokemons.length}/6 POKEMON</p>
                </div>
                
                {activeTeam.pokemons.length < 6 && (
                  <motion.button
                    onClick={() => setShowPokemonSelector(true)}
                    className="pixel-btn btn-green text-xs py-1 px-2"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Plus size={14} />
                    <span className="hidden xs:inline">ADD</span>
                  </motion.button>
                )}
              </div>
              
              {/* Team Pokemon */}
              <div className="p-4">
                {activeTeam.pokemons.length === 0 ? (
                  <motion.div 
                    className="text-center p-4"
                    initial={{ scale: 0.9 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  >
                    <motion.div
                      animate={{ 
                        rotate: [0, 5, 0, -5, 0],
                        scale: [1, 1.05, 1]
                      }}
                      transition={{ 
                        repeat: Infinity,
                        duration: 4,
                      }}
                    >
                      <Users size={24} className="mx-auto mb-3" />
                    </motion.div>
                    <h4 className="text-sm mb-2">EMPTY TEAM</h4>
                    <p className="text-xs mb-4">
                      ADD POKEMON TO YOUR TEAM
                    </p>
                    
                    <motion.button
                      onClick={() => setShowPokemonSelector(true)}
                      className="pixel-btn btn-blue text-xs"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Plus size={14} />
                      <span>ADD POKEMON</span>
                    </motion.button>
                  </motion.div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {activeTeam.pokemons.map((pokemon, index) => (
                      <motion.div 
                        key={pokemon.id} 
                        className="retro-dialog p-2 flex gap-2 items-center"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        whileHover={{ y: -3 }}
                      >
                        <motion.img
                          src={pokemon.sprites.front_default}
                          alt={pokemon.name}
                          className="w-12 h-12 bg-gb-lightest min-w-12"
                          animate={{ y: [0, -3, 0] }}
                          transition={{ repeat: Infinity, duration: 1.5 }}
                        />
                        
                        <div className="flex-1 min-w-0 overflow-hidden">
                          <h4 className="text-xs uppercase truncate">{pokemon.name}</h4>
                          
                          <div className="flex flex-wrap gap-1 mt-1">
                            {pokemon.types.map(type => (
                              <TypeBadge key={type.name} type={type.name} />
                            ))}
                          </div>
                        </div>
                        
                        <motion.button
                          onClick={() => handleRemovePokemon(pokemon.id)}
                          className="text-retro-dark-red hover:text-retro-red ml-1"
                          title="Remove from Team"
                          whileHover={{ scale: 1.2 }}
                          whileTap={{ scale: 0.8 }}
                        >
                          <X size={14} />
                        </motion.button>
                      </motion.div>
                    ))}
                    
                    {/* Empty Slots */}
                    {Array.from({ length: 6 - activeTeam.pokemons.length }).map((_, index) => (
                      <motion.button
                        key={`empty-${index}`}
                        onClick={() => setShowPokemonSelector(true)}
                        className="team-slot"
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: (activeTeam.pokemons.length + index) * 0.1 }}
                      >
                        <motion.div 
                          className="text-xs"
                          animate={{ scale: [1, 1.1, 1] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        >
                          ADD POKEMON
                        </motion.div>
                      </motion.button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </div>
      </div>
      
      {/* Pokemon Selector Modal */}
      <AnimatePresence>
        {showPokemonSelector && (
          <motion.div 
            className="fixed inset-0 bg-retro-darkest-green bg-opacity-90 flex items-center justify-center z-50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div 
              className="retro-dialog max-w-xl w-full max-h-[90vh] flex flex-col"
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
            >
              <div className="pixel-card-header flex justify-between items-center">
                <h3 className="text-sm">SELECT POKEMON</h3>
                
                <motion.button
                  onClick={() => setShowPokemonSelector(false)}
                  className="text-retro-light-blue hover:text-retro-white"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <X size={16} />
                </motion.button>
              </div>
              
              <div className="p-4 overflow-hidden flex-1 flex flex-col">
                {/* Search Bar */}
                <div className="mb-4">
                  <input
                    type="text"
                    placeholder="SEARCH POKEMON..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full"
                  />
                </div>
                
                {/* Pokemon Grid */}
                <div className="flex-1 overflow-y-auto">
                  {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 animate-pulse">
                      {Array.from({ length: 9 }).map((_, index) => (
                        <div key={index} className="h-20 bg-retro-dark-blue"></div>
                      ))}
                    </div>
                  ) : availablePokemon.length === 0 ? (
                    <div className="text-center p-4">
                      <p className="text-xs">NO POKEMON FOUND</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                      {availablePokemon.map((pokemon, index) => (
                        <motion.button
                          key={pokemon.id}
                          onClick={() => handleAddPokemon(pokemon)}
                          disabled={activeTeam.pokemons.some(p => p.id === pokemon.id)}
                          className={`retro-dialog flex items-center p-2 ${
                            activeTeam.pokemons.some(p => p.id === pokemon.id)
                              ? 'opacity-50 cursor-not-allowed'
                              : ''
                          } ${index === selectedPokemonIndex ? 'ring-2 ring-retro-yellow' : ''}`}
                          onMouseEnter={() => setSelectedPokemonIndex(index)}
                          whileHover={activeTeam.pokemons.some(p => p.id === pokemon.id) ? {} : { scale: 1.03 }}
                          whileTap={activeTeam.pokemons.some(p => p.id === pokemon.id) ? {} : { scale: 0.97 }}
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.03 }}
                        >
                          <motion.img
                            src={pokemon.sprites.front_default}
                            alt={pokemon.name}
                            className="w-10 h-10 bg-gb-lightest"
                            animate={index === selectedPokemonIndex ? { y: [0, -3, 0] } : {}}
                            transition={index === selectedPokemonIndex ? { repeat: Infinity, duration: 1.5 } : {}}
                          />
                          
                          <div className="ml-2 text-left overflow-hidden">
                            <h4 className="text-xs uppercase truncate">{pokemon.name}</h4>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {pokemon.types.map(type => (
                                <TypeBadge key={type.name} type={type.name} />
                              ))}
                            </div>
                          </div>
                          
                          {index === selectedPokemonIndex && !activeTeam.pokemons.some(p => p.id === pokemon.id) && (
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
                </div>
                
                {/* Pagination */}
                {!debouncedSearch && (
                  <div className="mt-4 flex justify-center">
                    <div className="flex items-center gap-2 text-xs">
                      <motion.button
                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                        disabled={currentPage === 1}
                        className={`pixel-btn ${
                          currentPage === 1
                            ? 'bg-retro-dark-blue text-retro-dark-gray cursor-not-allowed'
                            : 'btn-blue'
                        } text-xs py-1 px-2`}
                        whileHover={{ scale: currentPage === 1 ? 1 : 1.05 }}
                        whileTap={{ scale: currentPage === 1 ? 1 : 0.95 }}
                      >
                        PREV
                      </motion.button>
                      
                      <span className="px-2">
                        PAGE {currentPage}/{totalPages}
                      </span>
                      
                      <motion.button
                        onClick={() => setCurrentPage(prev => prev + 1)}
                        disabled={currentPage >= totalPages}
                        className={`pixel-btn ${
                          currentPage >= totalPages
                            ? 'bg-retro-dark-blue text-retro-dark-gray cursor-not-allowed'
                            : 'btn-blue'
                        } text-xs py-1 px-2`}
                        whileHover={{ scale: currentPage >= totalPages ? 1 : 1.05 }}
                        whileTap={{ scale: currentPage >= totalPages ? 1 : 0.95 }}
                      >
                        NEXT
                      </motion.button>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="text-box text-xs m-2">
                <p>USE ARROWS TO NAVIGATE</p>
                <p>PRESS ENTER TO SELECT</p>
                <p>PRESS ESC TO CLOSE</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Controls Help */}
      <div className="text-box text-xs mt-4">
        <p>USE ARROWS TO NAVIGATE</p>
        <p>PRESS ENTER TO SELECT</p>
        <p>PRESS ESC TO CLOSE POPUP</p>
      </div>
    </motion.div>
  );
};

export default TeamBuilder;