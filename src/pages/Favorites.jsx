import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Search, Zap, ArrowLeft, Filter } from 'lucide-react';
import { useFavorites } from '../contexts/FavoritesContext';
import { useTeams } from '../contexts/TeamsContext';
import PokemonCard from '../components/pokemon/PokemonCard';
import TypeBadge from '../components/ui/TypeBadge';

const Favorites = () => {
  const { favorites, removeFavorite } = useFavorites();
  const { teams, addPokemonToTeam } = useTeams();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [showTeamSelector, setShowTeamSelector] = useState(false);
  const [selectedPokemon, setSelectedPokemon] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [selectedTeamIndex, setSelectedTeamIndex] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  
  // Pokemon types for filter
  const pokemonTypes = [
    'all', 'normal', 'fire', 'water', 'electric', 'grass', 'ice', 
    'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug',
    'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'
  ];
  
  // Filter favorites
  const filteredFavorites = favorites.filter(pokemon => {
    const matchesSearch = searchTerm === '' || 
      pokemon.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pokemon.id.toString().includes(searchTerm);
      
    const matchesType = selectedType === '' || selectedType === 'all' ||
      pokemon.types.some(type => type.name.toLowerCase() === selectedType.toLowerCase());
      
    return matchesSearch && matchesType;
  });
  
  // Keyboard navigation for favorites grid
  useEffect(() => {
    if (showTeamSelector) return; // Don't handle grid navigation when team selector is open
    
    const handleKeyDown = (e) => {
      const itemCount = filteredFavorites.length;
      if (itemCount === 0) return;

      const cols = window.innerWidth >= 1024 ? 3 : window.innerWidth >= 768 ? 2 : 1;
      
      switch (e.key) {
        case 'ArrowUp':
          setSelectedIndex(prev => Math.max(0, prev - cols));
          break;
        case 'ArrowDown':
          setSelectedIndex(prev => Math.min(itemCount - 1, prev + cols));
          break;
        case 'ArrowLeft':
          setSelectedIndex(prev => Math.max(0, prev - 1));
          break;
        case 'ArrowRight':
          setSelectedIndex(prev => Math.min(itemCount - 1, prev + 1));
          break;
        case 'Enter':
          if (filteredFavorites[selectedIndex]) {
            window.location.href = `/pokemon/${filteredFavorites[selectedIndex].id}`;
          }
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filteredFavorites, selectedIndex, showTeamSelector]);

  // Keyboard navigation for team selector
  useEffect(() => {
    if (!showTeamSelector || teams.length === 0) return;

    const handleKeyDown = (e) => {
      switch (e.key) {
        case 'ArrowUp':
          setSelectedTeamIndex(prev => Math.max(0, prev - 1));
          break;
        case 'ArrowDown':
          setSelectedTeamIndex(prev => Math.min(teams.length - 1, prev + 1));
          break;
        case 'Enter':
          if (teams[selectedTeamIndex]) {
            addToTeam(teams[selectedTeamIndex].id);
          }
          break;
        case 'Escape':
          setShowTeamSelector(false);
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showTeamSelector, teams, selectedTeamIndex]);
  
  // Handle remove from favorites
  const handleRemoveFavorite = (pokemonId) => {
    removeFavorite(pokemonId);
  };
  
  // Handle add to team
  const handleAddToTeam = (pokemon) => {
    setSelectedPokemon(pokemon);
    setShowTeamSelector(true);
    setSelectedTeamIndex(0); // Reset team selection
  };
  
  // Add selected Pokemon to team
  const addToTeam = (teamId) => {
    if (!selectedPokemon) return;
    
    addPokemonToTeam(teamId, selectedPokemon);
    setShowTeamSelector(false);
    setSelectedPokemon(null);
  };
  
  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-lg retro-text">MY FAVORITES</h1>
        
        <Link
          to="/pokedex"
          className="pixel-btn btn-blue text-xs"
        >
          <ArrowLeft size={14} />
          <span>BACK</span>
        </Link>
      </div>
      
      {/* Search and Filter */}
      <div className="retro-dialog mb-4">
        <div className="pixel-card-header flex items-center justify-between">
          <h2 className="text-xs">SEARCH & FILTER</h2>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="text-xs flex items-center gap-1"
          >
            <Filter size={14} />
            <span>{showFilters ? 'HIDE' : 'SHOW'}</span>
          </button>
        </div>
        <div className="p-2">
          <div className="mb-2">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="SEARCH FAVORITES..."
              className="w-full"
            />
          </div>
          
          {showFilters && (
            <div className="mb-2">
              <div className="text-xs mb-1">TYPE FILTER:</div>
              <div className="flex flex-wrap gap-1">
                {pokemonTypes.map((type) => (
                  <button
                    key={type}
                    onClick={() => setSelectedType(type)}
                    className={`text-xs px-2 py-1 ${
                      selectedType === type
                        ? 'bg-retro-green text-retro-black'
                        : 'bg-retro-dark-green text-retro-light-green'
                    }`}
                  >
                    {type.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Favorites Content */}
      {favorites.length === 0 ? (
        <div className="retro-dialog p-4 text-center">
          <div className="flex justify-center mb-4">
            <Heart size={32} className="text-retro-dark-red" />
          </div>
          
          <h2 className="text-lg mb-4">NO FAVORITES YET</h2>
          <p className="text-xs mb-6">
            YOU HAVEN'T ADDED ANY POKEMON TO YOUR FAVORITES
          </p>
          
          <Link
            to="/pokedex"
            className="pixel-btn btn-blue text-xs"
          >
            <Search size={14} />
            <span>EXPLORE POKEDEX</span>
          </Link>
        </div>
      ) : filteredFavorites.length === 0 ? (
        <div className="retro-dialog p-4 text-center">
          <h2 className="text-lg mb-4">NO MATCHING FAVORITES</h2>
          <p className="text-xs mb-4">
            NO FAVORITES MATCH YOUR SEARCH OR FILTER
          </p>
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedType('');
            }}
            className="pixel-btn btn-blue text-xs"
          >
            CLEAR FILTERS
          </button>
        </div>
      ) : (
        <div className="retro-grid">
          {filteredFavorites.map((pokemon, index) => (
            <div 
              key={pokemon.id} 
              className={`${index === selectedIndex ? 'ring-2 ring-retro-yellow' : ''}`}
              onMouseEnter={() => setSelectedIndex(index)}
            >
              <div className="retro-dialog overflow-hidden">
                <Link to={`/pokemon/${pokemon.id}`} className="block">
                  <div className="bg-gb-lightest p-2 relative">
                    <img
                      src={pokemon.sprites.front_default}
                      alt={pokemon.name}
                      className="w-16 h-16 object-contain mx-auto"
                    />
                    
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleRemoveFavorite(pokemon.id);
                      }}
                      className="absolute top-1 right-1 w-6 h-6 flex items-center justify-center bg-retro-darkest-green"
                    >
                      <Heart
                        size={14} 
                        className="text-retro-dark-red fill-current"
                      />
                    </button>
                  </div>
                  
                  <div className="p-2">
                    <div className="flex justify-between items-start mb-1">
                      <h3 className="text-xs uppercase">
                        {pokemon.name.replace('-', ' ')}
                      </h3>
                      <span className="text-xs">No.{pokemon.id.toString().padStart(3, '0')}</span>
                    </div>
                    
                    <div className="flex gap-1 mb-2">
                      {pokemon.types.map(type => (
                        <TypeBadge key={type.name} type={type.name} />
                      ))}
                    </div>
                  </div>
                </Link>
                
                <div className="p-1 border-t-2 border-retro-dark-blue grid grid-cols-2 gap-1">
                  <Link
                    to={`/battle?pokemon=${pokemon.id}`}
                    className="pixel-btn btn-red text-xs py-1 px-1 flex items-center justify-center"
                    onClick={(e) => e.stopPropagation()}
                  >
                    BATTLE
                  </Link>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAddToTeam(pokemon);
                    }}
                    className="pixel-btn btn-blue text-xs py-1 px-1"
                  >
                    TEAM
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {/* Team Selector Modal */}
      {showTeamSelector && (
        <div className="fixed inset-0 bg-retro-darkest-green bg-opacity-90 flex items-center justify-center z-50 p-4">
          <div className="retro-dialog max-w-xs w-full">
            <div className="pixel-card-header flex justify-between items-center">
              <h3 className="text-xs">SELECT TEAM</h3>
              
              <button
                onClick={() => {
                  setShowTeamSelector(false);
                  setSelectedPokemon(null);
                }}
                className="text-retro-light-blue hover:text-retro-white"
              >
                ×
              </button>
            </div>
            
            <div className="p-2">
              {teams.length === 0 ? (
                <div className="text-center p-4">
                  <p className="text-xs mb-4">YOU DON'T HAVE ANY TEAMS YET</p>
                  
                  <Link
                    to="/teams"
                    className="pixel-btn btn-blue text-xs"
                    onClick={() => setShowTeamSelector(false)}
                  >
                    CREATE TEAM
                  </Link>
                </div>
              ) : (
                <div className="space-y-1 max-h-60 overflow-y-auto">
                  {teams.map((team, index) => (
                    <button
                      key={team.id}
                      onClick={() => addToTeam(team.id)}
                      disabled={
                        team.pokemons.length >= 6 ||
                        team.pokemons.some(p => p.id === selectedPokemon?.id)
                      }
                      onMouseEnter={() => setSelectedTeamIndex(index)}
                      className={`retro-menu-item text-xs w-full text-left flex justify-between items-center ${
                        team.pokemons.length >= 6 || team.pokemons.some(p => p.id === selectedPokemon?.id)
                          ? 'opacity-50 cursor-not-allowed'
                          : ''
                      } ${index === selectedTeamIndex ? 'active' : ''}`}
                    >
                      <div>
                        <h4>{team.name}</h4>
                        <p className="text-retro-gray">{team.pokemons.length}/6 POKEMON</p>
                      </div>
                      
                      {team.pokemons.some(p => p.id === selectedPokemon?.id) && (
                        <span className="bg-retro-dark-blue px-1 py-0.5 text-xs">
                          ALREADY IN TEAM
                        </span>
                      )}
                      
                      {team.pokemons.length >= 6 && !team.pokemons.some(p => p.id === selectedPokemon?.id) && (
                        <span className="bg-retro-dark-blue px-1 py-0.5 text-xs">
                          TEAM FULL
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
            
            <div className="text-box text-xs m-2">
              <p>USE ARROWS TO NAVIGATE</p>
              <p>PRESS ENTER TO SELECT</p>
              <p>PRESS ESC TO CLOSE</p>
            </div>
          </div>
        </div>
      )}
      
      {/* Controls Help */}
      <div className="text-box text-xs mt-4">
        <p>USE ARROWS TO NAVIGATE</p>
        <p>PRESS ENTER TO VIEW DETAILS</p>
      </div>
    </div>
  );
};

export default Favorites;