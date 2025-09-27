import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Heart, ArrowLeft, Zap, Info, Star, Plus, BarChart3 } from 'lucide-react';
import { getPokemonByNameOrId, getEvolutionChain, getMoveDetails } from '../services/pokeApi';
import TypeBadge from '../components/ui/TypeBadge';
import { useFavorites } from '../contexts/FavoritesContext';
import { useTeams } from '../contexts/TeamsContext';

const PokemonDetail = () => {
  const { id } = useParams();
  const [pokemon, setPokemon] = useState(null);
  const [evolutions, setEvolutions] = useState([]);
  const [moveDetails, setMoveDetails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('stats');
  const [showShiny, setShowShiny] = useState(false);
  const [showTeamDropdown, setShowTeamDropdown] = useState(false);
  
  const { isFavorite, addFavorite, removeFavorite } = useFavorites();
  const { teams, addPokemonToTeam } = useTeams();
  
  useEffect(() => {
    const loadPokemonData = async () => {
      try {
        setLoading(true);
        
        // Get basic Pokémon data
        const pokemonData = await getPokemonByNameOrId(id);
        setPokemon(pokemonData);
        
        // Get evolution chain
        if (pokemonData.species.evolution_chain_url) {
          const evolutionData = await getEvolutionChain(pokemonData.species.evolution_chain_url);
          setEvolutions(evolutionData);
        }
        
        // Get move details
        if (pokemonData.moves.length > 0) {
          const moveData = await Promise.all(
            pokemonData.moves.map(move => getMoveDetails(move.url))
          );
          setMoveDetails(moveData);
        }
      } catch (error) {
        console.error('Error loading Pokémon details:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadPokemonData();
  }, [id]);
  
  const handleFavoriteToggle = () => {
    if (!pokemon) return;
    
    if (isFavorite(pokemon.id)) {
      removeFavorite(pokemon.id);
    } else {
      addFavorite(pokemon);
    }
  };
  
  const handleAddToTeam = (teamId) => {
    if (!pokemon) return;
    addPokemonToTeam(teamId, pokemon);
    setShowTeamDropdown(false);
  };
  
  // Handle keyboard navigation for tabs
  useEffect(() => {
    const handleKeyDown = (e) => {
      switch(e.key) {
        case 'ArrowLeft':
          if (activeTab === 'stats') setActiveTab('evolution');
          else if (activeTab === 'moves') setActiveTab('stats');
          else if (activeTab === 'evolution') setActiveTab('moves');
          break;
        case 'ArrowRight':
          if (activeTab === 'stats') setActiveTab('moves');
          else if (activeTab === 'moves') setActiveTab('evolution');
          else if (activeTab === 'evolution') setActiveTab('stats');
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab]);
  
  if (loading) {
    return (
      <div className="retro-dialog flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-retro-light-green border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-xs">LOADING POKEMON DATA...</p>
        </div>
      </div>
    );
  }
  
  if (!pokemon) {
    return (
      <div className="retro-dialog text-center py-8">
        <h2 className="text-lg mb-4">POKEMON NOT FOUND</h2>
        <p className="text-xs mb-6">THE POKEMON YOU'RE LOOKING FOR DOESN'T EXIST</p>
        <Link 
          to="/pokedex" 
          className="pixel-btn btn-blue text-xs"
        >
          <ArrowLeft size={14} />
          <span>BACK TO POKEDEX</span>
        </Link>
      </div>
    );
  }
  
  // Calculate star rating based on total base stats
  const totalStats = pokemon.stats.reduce((sum, stat) => sum + stat.base_value, 0);
  const starRating = Math.min(5, Math.max(1, Math.floor(totalStats / 100)));
  
  return (
    <div>
      {/* Back Button */}
      <Link 
        to="/pokedex" 
        className="pixel-btn btn-blue mb-4 text-xs inline-flex items-center"
      >
        <ArrowLeft size={14} />
        <span>BACK</span>
      </Link>
      
      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left Column: Image & Basic Info */}
        <div className="lg:col-span-1">
          <div className="retro-dialog">
            {/* Image with controls */}
            <div className="relative">
              <div className="bg-gb-lightest p-4">
                <img
                  src={showShiny 
                    ? (pokemon.sprites.front_shiny || pokemon.sprites.front_default)
                    : (pokemon.sprites.front_default)
                  }
                  alt={pokemon.name}
                  className="w-full h-32 object-contain mx-auto"
                />
              </div>
              
              <div className="absolute top-2 right-2 flex gap-1">
                <button
                  onClick={handleFavoriteToggle}
                  className="w-6 h-6 flex items-center justify-center bg-retro-darkest-green"
                >
                  <Heart
                    size={14} 
                    className={isFavorite(pokemon.id) ? 'text-retro-dark-red fill-current' : 'text-retro-light-green'}
                  />
                </button>
              </div>
              
              <button
                onClick={() => setShowShiny(!showShiny)}
                className="absolute bottom-2 right-2 bg-retro-dark-red text-xs py-1 px-2"
              >
                {showShiny ? 'NORMAL' : 'SHINY'}
              </button>
            </div>
            
            {/* Basic Info */}
            <div className="p-3">
              <div className="flex justify-between items-start mb-2">
                <h1 className="text-sm uppercase">
                  {pokemon.name.replace('-', ' ')}
                </h1>
                <span className="text-xs">No.{pokemon.id.toString().padStart(3, '0')}</span>
              </div>
              
              <div className="flex gap-1 mb-2">
                {pokemon.types.map(type => (
                  <TypeBadge key={type.name} type={type.name} />
                ))}
              </div>
              
              <div className="flex items-center mb-3">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={12}
                    className={i < starRating ? 'text-retro-yellow fill-current' : 'text-retro-gray'}
                  />
                ))}
              </div>
              
              <p className="text-xs mb-3">
                {pokemon.species?.flavor_text || 'A MYSTERIOUS POKEMON.'}
              </p>
              
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <p className="text-retro-gray">HEIGHT</p>
                  <p>{(pokemon.height / 10).toFixed(1)} m</p>
                </div>
                <div>
                  <p className="text-retro-gray">WEIGHT</p>
                  <p>{(pokemon.weight / 10).toFixed(1)} kg</p>
                </div>
                <div>
                  <p className="text-retro-gray">COLOR</p>
                  <p className="uppercase">{pokemon.species?.color || 'UNKNOWN'}</p>
                </div>
                <div>
                  <p className="text-retro-gray">GENERATION</p>
                  <p className="uppercase">
                    {pokemon.species?.generation?.replace('-', ' ') || 'UNKNOWN'}
                  </p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Battle Actions */}
          <div className="mt-4 flex gap-2">
            <Link
              to={`/battle?pokemon=${pokemon.id}`}
              className="pixel-btn btn-red text-xs flex-1"
            >
              <Zap size={14} />
              <span>BATTLE</span>
            </Link>
            
            <div className="relative flex-1">
              <button
                onClick={() => setShowTeamDropdown(!showTeamDropdown)}
                className="pixel-btn btn-blue text-xs w-full"
              >
                <Plus size={14} />
                <span>ADD TO TEAM</span>
              </button>
              
              {showTeamDropdown && (
                <div className="absolute top-full left-0 mt-1 w-full retro-menu z-10">
                  {teams.length === 0 ? (
                    <div className="retro-menu-item text-xs">
                      NO TEAMS CREATED
                    </div>
                  ) : (
                    teams.map(team => (
                      <button
                        key={team.id}
                        className="retro-menu-item text-xs w-full text-left"
                        onClick={() => handleAddToTeam(team.id)}
                      >
                        {team.name} ({team.pokemons.length}/6)
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
        
        {/* Right Column: Details Tabs */}
        <div className="lg:col-span-2">
          <div className="retro-dialog">
            {/* Tabs */}
            <div className="flex">
              <button
                onClick={() => setActiveTab('stats')}
                className={`text-xs flex-1 p-2 flex items-center justify-center gap-1 ${
                  activeTab === 'stats'
                    ? 'bg-retro-dark-blue text-retro-light-green border-b-2 border-retro-light-green'
                    : 'bg-retro-darkest-green text-retro-gray hover:text-retro-light-green'
                }`}
              >
                <BarChart3 size={14} />
                <span>STATS</span>
              </button>
              
              <button
                onClick={() => setActiveTab('moves')}
                className={`text-xs flex-1 p-2 flex items-center justify-center gap-1 ${
                  activeTab === 'moves'
                    ? 'bg-retro-dark-blue text-retro-light-green border-b-2 border-retro-light-green'
                    : 'bg-retro-darkest-green text-retro-gray hover:text-retro-light-green'
                }`}
              >
                <Zap size={14} />
                <span>MOVES</span>
              </button>
              
              <button
                onClick={() => setActiveTab('evolution')}
                className={`text-xs flex-1 p-2 flex items-center justify-center gap-1 ${
                  activeTab === 'evolution'
                    ? 'bg-retro-dark-blue text-retro-light-green border-b-2 border-retro-light-green'
                    : 'bg-retro-darkest-green text-retro-gray hover:text-retro-light-green'
                }`}
              >
                <Info size={14} />
                <span>EVOLUTION</span>
              </button>
            </div>
            
            {/* Tab Content */}
            <div className="p-4">
              {/* Stats Tab */}
              {activeTab === 'stats' && (
                <div>
                  <h3 className="text-sm mb-3">BASE STATS</h3>
                  
                  <div className="space-y-3">
                    {pokemon.stats.map(stat => {
                      // Normalize stat value for progress bar (max is usually 255)
                      const percentage = Math.min(100, (stat.base_value / 255) * 100);
                      
                      // Determine color based on stat value
                      let barColor;
                      if (stat.base_value < 50) barColor = 'bg-retro-dark-red';
                      else if (stat.base_value < 80) barColor = 'bg-retro-yellow';
                      else if (stat.base_value < 120) barColor = 'bg-retro-green';
                      else barColor = 'bg-retro-light-blue';
                      
                      return (
                        <div key={stat.name}>
                          <div className="flex justify-between items-center mb-1 text-xs">
                            <span className="uppercase">
                              {stat.name.replace('-', ' ')}
                            </span>
                            <span className="font-bold">{stat.base_value}</span>
                          </div>
                          <div className="hp-bar">
                            <div
                              className={`hp-bar-fill ${barColor}`}
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      );
                    })}
                    
                    {/* Total Stats */}
                    <div className="pt-2 mt-2 border-t-2 border-retro-dark-blue">
                      <div className="flex justify-between items-center mb-1 text-xs">
                        <span className="font-bold">TOTAL</span>
                        <span className="font-bold">{totalStats}</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Abilities */}
                  <h3 className="text-sm mt-6 mb-3">ABILITIES</h3>
                  
                  <div className="space-y-2">
                    {pokemon.abilities.map(ability => (
                      <div key={ability.name} className="retro-dialog p-2">
                        <div className="flex justify-between items-center mb-1">
                          <h4 className="text-xs uppercase">
                            {ability.name.replace('-', ' ')}
                          </h4>
                          {ability.is_hidden && (
                            <span className="text-xs px-1 bg-retro-dark-blue">
                              HIDDEN
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Moves Tab */}
              {activeTab === 'moves' && (
                <div>
                  <h3 className="text-sm mb-3">MOVES</h3>
                  
                  {moveDetails.length === 0 ? (
                    <p className="text-xs">NO MOVE INFORMATION AVAILABLE</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-80 overflow-y-auto">
                      {moveDetails.slice(0, 8).map(move => (
                        <div key={move.id} className="retro-dialog p-2">
                          <div className="flex justify-between items-center mb-1">
                            <h4 className="text-xs uppercase">
                              {move.name.replace('-', ' ')}
                            </h4>
                            <TypeBadge type={move.type} />
                          </div>
                          
                          <div className="grid grid-cols-3 gap-1 text-xs">
                            <div>
                              <span className="text-retro-gray">POWER</span>
                              <p>{move.power || '-'}</p>
                            </div>
                            <div>
                              <span className="text-retro-gray">ACC</span>
                              <p>{move.accuracy || '-'}</p>
                            </div>
                            <div>
                              <span className="text-retro-gray">PP</span>
                              <p>{move.pp || '-'}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
              
              {/* Evolution Tab */}
              {activeTab === 'evolution' && (
                <div>
                  <h3 className="text-sm mb-3">EVOLUTION CHAIN</h3>
                  
                  {evolutions.length === 0 ? (
                    <p className="text-xs">NO EVOLUTION INFORMATION AVAILABLE</p>
                  ) : (
                    <div className="space-y-4">
                      {evolutions.map((evolution, index) => (
                        <div key={index} className="flex items-center">
                          <div className="w-1/3 text-center">
                            <Link
                              to={`/pokemon/${evolution.species_name}`}
                              className="retro-dialog p-2 block uppercase"
                            >
                              {evolution.species_name.replace('-', ' ')}
                            </Link>
                          </div>
                          
                          <div className="w-1/3 flex flex-col items-center">
                            <div className="w-full h-1 bg-retro-dark-blue"></div>
                            <div className="text-center text-xs text-retro-gray mt-1">
                              {evolution.min_level ? `LVL ${evolution.min_level}` : ''}
                              {evolution.trigger_name === 'use-item' && evolution.item ? ` + ${evolution.item}` : ''}
                              {!evolution.min_level && evolution.trigger_name !== 'use-item' ? 'SPECIAL' : ''}
                            </div>
                          </div>
                          
                          <div className="w-1/3 text-center">
                            <Link
                              to={`/pokemon/${evolution.evolves_to}`}
                              className="retro-dialog p-2 block uppercase"
                            >
                              {evolution.evolves_to.replace('-', ' ')}
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Controls Help */}
      <div className="text-box text-xs mt-4">
        <p>USE LEFT/RIGHT ARROWS TO SWITCH TABS</p>
      </div>
    </div>
  );
};

export default PokemonDetail;