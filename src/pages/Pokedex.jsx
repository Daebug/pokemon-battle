import { useState, useEffect } from 'react';
import { Search, Filter, ChevronLeft, ChevronRight, Loader, AlertCircle } from 'lucide-react';
import PokemonCard from '../components/pokemon/PokemonCard';
import { getPokemonList, searchAndFilterPokemon } from '../services/pokeApi';
import { useTeams } from '../contexts/TeamsContext';
import { motion, AnimatePresence } from 'framer-motion';

const Pokedex = () => {
  const [pokemons, setPokemons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedType, setSelectedType] = useState('');
  const [selectedPokemonIndex, setSelectedPokemonIndex] = useState(0);
  const { addPokemonToTeam } = useTeams();
  
  const ITEMS_PER_PAGE = 12;
  
  // Pokémon types for filter
  const pokemonTypes = [
    'all', 'normal', 'fire', 'water', 'electric', 'grass', 'ice', 
    'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug',
    'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'
  ];
  
  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(1); // Reset to first page on new search
    }, 500);
    
    return () => clearTimeout(timer);
  }, [searchTerm]);
  
  // Load Pokémon data
// Load Pokémon data with direct API filtering
useEffect(() => {
    const loadPokemon = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Calculate the offset for pagination
        const offset = (currentPage - 1) * ITEMS_PER_PAGE;
        
        // Use the combined search and filter function that queries the API directly
        const response = await searchAndFilterPokemon(
          debouncedSearch,
          selectedType,
          ITEMS_PER_PAGE,
          offset
        );
        
        setPokemons(response.results);
        setTotalCount(response.count);
        setTotalPages(Math.ceil(response.count / ITEMS_PER_PAGE));
      } catch (error) {
        console.error("Failed to load Pokémon data:", error);
        setError("Failed to load Pokémon data. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    
    loadPokemon();
  }, [currentPage, debouncedSearch, selectedType]);
  
  // Update handle type filter function to reset pagination
  const handleTypeFilter = (type) => {
    setSelectedType(type);
    setCurrentPage(1); // Reset to first page on new filter
    setSelectedPokemonIndex(0); // Reset selection
  };
  
  // Function to determine badge size based on screen width
  const getBadgeSize = () => {
    if (window.innerWidth < 375) return 'small';
    if (window.innerWidth < 640) return 'small';
    return 'normal';
  };
  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      const itemCount = pokemons.length;
      if (itemCount === 0) return;
      
      const cols = window.innerWidth >= 1200 ? 4 : window.innerWidth >= 992 ? 3 : window.innerWidth >= 768 ? 2 : 1;
      
      switch (e.key) {
        case 'ArrowUp':
          setSelectedPokemonIndex(prev => Math.max(0, prev - cols));
          break;
        case 'ArrowDown':
          setSelectedPokemonIndex(prev => Math.min(itemCount - 1, prev + cols));
          break;
        case 'ArrowLeft':
          if (selectedPokemonIndex === 0 && currentPage > 1) {
            // Go to previous page and select last item
            handlePageChange(currentPage - 1);
            setSelectedPokemonIndex(ITEMS_PER_PAGE - 1);
          } else {
            setSelectedPokemonIndex(prev => Math.max(0, prev - 1));
          }
          break;
        case 'ArrowRight':
          if (selectedPokemonIndex === itemCount - 1 && currentPage < totalPages) {
            // Go to next page and select first item
            handlePageChange(currentPage + 1);
            setSelectedPokemonIndex(0);
          } else {
            setSelectedPokemonIndex(prev => Math.min(itemCount - 1, prev + 1));
          }
          break;
        case 'Enter':
          if (pokemons[selectedPokemonIndex]) {
            window.location.href = `/pokemon/${pokemons[selectedPokemonIndex].id}`;
          }
          break;
        default:
          break;
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pokemons, selectedPokemonIndex, currentPage, totalPages]);
  
  const handlePageChange = (newPage) => {
    if (newPage > 0 && newPage <= totalPages) {
      setCurrentPage(newPage);
      setSelectedPokemonIndex(0); // Reset selection on page change
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  
  const handleTeamSelect = (teamId, pokemon) => {
    addPokemonToTeam(teamId, pokemon);
  };
  
  const resetFilters = () => {
    setSearchTerm('');
    setDebouncedSearch('');
    setSelectedType('');
    setCurrentPage(1);
  };
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-screen-2xl mx-auto"
    >
      <h1 className="text-lg retro-text mb-4">POKÉDEX</h1>
      
      {/* Search and Filter */}
      <motion.div 
        className="mb-6"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className="retro-dialog">
          <div className="pixel-card-header flex justify-between items-center">
            <h2 className="text-xs">SEARCH & FILTER</h2>
            <motion.button
              onClick={() => setShowFilters(!showFilters)}
              className="text-xs flex items-center gap-1"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <Filter size={14} />
              <span>{showFilters ? 'HIDE FILTERS' : 'SHOW FILTERS'}</span>
            </motion.button>
          </div>
          
          <div className="p-3">
            {/* Search Bar */}
            <div className="mb-3 relative">
              <div className="absolute inset-y-0 left-2 flex items-center pointer-events-none">
                <Search size={14} className="text-retro-gray" />
              </div>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="SEARCH POKEMON BY NAME OR NUMBER"
                className="w-full pl-8"
              />
            </div>
            
            {/* Type Filter */}
            <AnimatePresence>
              {showFilters && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="mb-1 text-xs">FILTER BY TYPE:</div>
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
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        {type.toUpperCase()}
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
      
      {/* Total Count Display */}
      {!loading && !error && (
        <div className="text-xs mb-2">
          {totalCount > 0 ? (
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              FOUND {totalCount} POKEMON {debouncedSearch && `MATCHING "${debouncedSearch}"`} 
              {selectedType && selectedType !== 'all' && ` WITH TYPE ${selectedType.toUpperCase()}`}
            </motion.p>
          ) : null}
        </div>
      )}
      
{/* Pokémon Grid */}
{loading ? (
  <div className="flex flex-col items-center justify-center h-64">
    <motion.div 
      animate={{ rotate: 360 }}
      transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
      className="mb-4"
    >
      <Loader size={32} className="text-retro-light-green" />
    </motion.div>
    <p className="text-xs">LOADING POKEMON...</p>
  </div>
) : error ? (
  <motion.div 
    className="retro-dialog p-4 text-center"
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ duration: 0.3 }}
  >
    <AlertCircle size={32} className="mx-auto mb-4 text-retro-dark-red" />
    <p className="text-lg mb-4 text-retro-dark-red">ERROR</p>
    <p className="text-xs mb-6">{error}</p>
    <motion.button
      onClick={resetFilters}
      className="pixel-btn btn-blue text-xs"
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      RETRY
    </motion.button>
  </motion.div>
) : pokemons.length > 0 ? (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6 gap-4">
    {pokemons.map((pokemon, index) => (
      <motion.div
        key={pokemon.id}
        className={`${index === selectedPokemonIndex ? 'ring-2 ring-retro-yellow' : ''}`}
        onMouseEnter={() => setSelectedPokemonIndex(index)}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05 }}
      >
        <PokemonCard 
          pokemon={pokemon} 
          showTeamAdd={true} 
          onTeamSelect={handleTeamSelect}
          compact={window.innerWidth < 480}
        />
      </motion.div>
    ))}
  </div>
) : (
  <motion.div 
    className="retro-dialog text-center py-8"
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ duration: 0.3 }}
  >
    <p className="text-lg mb-4">NO POKÉMON FOUND</p>
    <p className="text-xs mb-6">
      TRY DIFFERENT SEARCH TERMS OR FILTERS
    </p>
    <motion.button
      onClick={resetFilters}
      className="pixel-btn btn-blue text-xs"
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      CLEAR FILTERS
    </motion.button>
  </motion.div>
)}
      
      {/* Pagination */}
      {!loading && !error && pokemons.length > 0 && totalPages > 1 && (
        <motion.div 
          className="mt-6 flex justify-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="retro-dialog p-2 flex items-center gap-3">
            <motion.button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className={`w-8 h-8 flex items-center justify-center ${
                currentPage === 1
                  ? 'bg-retro-dark-blue text-retro-gray cursor-not-allowed'
                  : 'bg-retro-dark-blue text-retro-light-green hover:bg-retro-blue'
              }`}
              whileHover={currentPage === 1 ? {} : { scale: 1.1 }}
              whileTap={currentPage === 1 ? {} : { scale: 0.9 }}
            >
              <ChevronLeft size={16} />
            </motion.button>
            
            <div className="flex items-center gap-1">
              {(() => {
                let pages = [];
                const maxVisible = 5;
                
                if (totalPages <= maxVisible) {
                  // Show all pages if 5 or fewer
                  for (let i = 1; i <= totalPages; i++) {
                    pages.push(i);
                  }
                } else if (currentPage <= 3) {
                  // Near start
                  for (let i = 1; i <= 5; i++) {
                    pages.push(i);
                  }
                } else if (currentPage >= totalPages - 2) {
                  // Near end
                  for (let i = totalPages - 4; i <= totalPages; i++) {
                    pages.push(i);
                  }
                } else {
                  // Middle
                  for (let i = currentPage - 2; i <= currentPage + 2; i++) {
                    pages.push(i);
                  }
                }
                
                return pages.map(page => (
                  <motion.button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    className={`w-8 h-8 flex items-center justify-center ${
                      currentPage === page
                        ? 'bg-retro-green text-retro-black'
                        : 'bg-retro-dark-blue text-retro-light-green hover:bg-retro-blue'
                    }`}
                    whileHover={currentPage === page ? {} : { scale: 1.1 }}
                    whileTap={currentPage === page ? {} : { scale: 0.9 }}
                  >
                    {page}
                  </motion.button>
                ));
              })()}
              
              {totalPages > 5 && currentPage < totalPages - 2 && (
                <>
                  <span className="text-retro-gray px-1">...</span>
                  <motion.button
                    onClick={() => handlePageChange(totalPages)}
                    className="w-8 h-8 flex items-center justify-center bg-retro-dark-blue text-retro-light-green hover:bg-retro-blue"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    {totalPages}
                  </motion.button>
                </>
              )}
            </div>
            
            <motion.button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className={`w-8 h-8 flex items-center justify-center ${
                currentPage === totalPages
                  ? 'bg-retro-dark-blue text-retro-gray cursor-not-allowed'
                  : 'bg-retro-dark-blue text-retro-light-green hover:bg-retro-blue'
              }`}
              whileHover={currentPage === totalPages ? {} : { scale: 1.1 }}
              whileTap={currentPage === totalPages ? {} : { scale: 0.9 }}
            >
              <ChevronRight size={16} />
            </motion.button>
          </div>
        </motion.div>
      )}
      
      {/* Controls Help */}
      <div className="text-box text-xs mt-4">
        <p>USE ARROW KEYS TO NAVIGATE</p>
        <p>PRESS ENTER TO SELECT</p>
        <p>TYPE IN SEARCH BOX TO FIND POKEMON</p>
      </div>
    </motion.div>
  );
};

export default Pokedex;