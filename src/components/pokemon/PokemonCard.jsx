import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Star, Plus, Info } from 'lucide-react';
import { useFavorites } from '../../contexts/FavoritesContext';
import { useTeams } from '../../contexts/TeamsContext';
import TypeBadge from '../ui/TypeBadge';
import { motion, AnimatePresence } from 'framer-motion';

const PokemonCard = ({ 
  pokemon, 
  showActions = true, 
  showTeamAdd = false, 
  onTeamSelect = null,
  compact = false
}) => {
  const { isFavorite, addFavorite, removeFavorite } = useFavorites();
  const { teams } = useTeams();
  const [showTeamDropdown, setShowTeamDropdown] = useState(false);
  const [selectedTeamIndex, setSelectedTeamIndex] = useState(0);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  
  // Update window width on resize
  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  if (!pokemon) return null;
  
  const favorite = isFavorite(pokemon.id);
  
  // Calculate star rating based on total base stats
  const totalStats = pokemon.stats.reduce((sum, stat) => sum + stat.base_value, 0);
  const starRating = Math.min(5, Math.max(1, Math.floor(totalStats / 100)));
  
  const toggleFavorite = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (favorite) {
      removeFavorite(pokemon.id);
    } else {
      addFavorite(pokemon);
    }
  };
  
  const handleTeamClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setShowTeamDropdown(!showTeamDropdown);
  };
  
  const selectTeam = (e, teamId) => {
    e.preventDefault();
    e.stopPropagation();
    if (onTeamSelect) {
      onTeamSelect(teamId, pokemon);
    }
    setShowTeamDropdown(false);
  };

  // Keyboard navigation for team selection dropdown
  const handleTeamKeyDown = (e) => {
    if (!showTeamDropdown) return;
    
    switch(e.key) {
      case 'ArrowUp':
        setSelectedTeamIndex(prev => Math.max(0, prev - 1));
        break;
      case 'ArrowDown':
        setSelectedTeamIndex(prev => Math.min(teams.length - 1, prev + 1));
        break;
      case 'Enter':
        if (teams[selectedTeamIndex]) {
          selectTeam(e, teams[selectedTeamIndex].id);
        }
        break;
      case 'Escape':
        setShowTeamDropdown(false);
        break;
      default:
        break;
    }
  };
  
  // Determine badge size based on window width or compact prop
  const getBadgeSize = () => {
    if (compact) return 'small';
    if (windowWidth < 375) return 'small';
    return 'normal';
  };
  
  return (
    <motion.div 
      className="retro-dialog overflow-hidden relative transform transition-all"
      whileHover={{ y: -5 }}
      whileTap={{ scale: 0.98 }}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
      onKeyDown={handleTeamKeyDown}
      tabIndex={0} // For keyboard accessibility
    >
      <Link to={`/pokemon/${pokemon.id}`} className="block">
        <div className={`bg-gb-lightest ${compact ? 'p-1' : 'p-2'}`}>
          <motion.img 
            src={pokemon.sprites.front_default} 
            alt={pokemon.name}
            className={`w-full ${compact ? 'h-16' : 'h-24'} object-contain mx-auto`}
            animate={{ y: [0, -3, 0] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
          />
          
          {showActions && (
            <motion.button 
              onClick={toggleFavorite}
              className="absolute top-2 right-2 w-6 h-6 flex items-center justify-center bg-retro-darkest-green"
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.8 }}
            >
              <Heart 
                size={14} 
                className={favorite ? 'text-retro-dark-red fill-current' : 'text-retro-light-green'} 
              />
            </motion.button>
          )}
        </div>
        
        <div className={compact ? 'p-1' : 'p-2'}>
          <div className="flex justify-between items-start mb-1">
            <h3 className={`${compact ? 'text-[0.65rem]' : 'text-xs'} uppercase truncate`}>
              {pokemon.name.replace('-', ' ')}
            </h3>
            <span className={`${compact ? 'text-[0.65rem]' : 'text-xs'}`}>
              No.{pokemon.id.toString().padStart(3, '0')}
            </span>
          </div>
          
          <div className="flex flex-wrap gap-1 mb-2">
            {pokemon.types.map(type => (
              <TypeBadge key={type.name} type={type.name} size={getBadgeSize()} />
            ))}
          </div>
          
          {!compact && (
            <div className="flex items-center mb-2">
              {[...Array(5)].map((_, i) => (
                <motion.div
                  key={i}
                  animate={i < starRating ? {
                    scale: [1, 1.3, 1],
                    rotate: [0, 5, 0, -5, 0]
                  } : {}}
                  transition={i < starRating ? {
                    repeat: Infinity,
                    duration: 4,
                    delay: i * 0.2
                  } : {}}
                >
                  <Star 
                    size={10} 
                    className={i < starRating ? 'text-retro-yellow fill-current' : 'text-retro-gray'} 
                  />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </Link>
      
      {showTeamAdd && (
        <div className={`p-1 border-t-2 border-retro-dark-blue grid grid-cols-2 gap-1`}>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link
              to={`/battle?pokemon=${pokemon.id}`}
              className="pixel-btn btn-red text-xs py-1 px-2 flex items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              BATTLE
            </Link>
          </motion.div>
          
          <div className="relative">
            <motion.button 
              onClick={handleTeamClick}
              className="pixel-btn btn-blue text-xs py-1 px-2 w-full"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              TEAM
            </motion.button>
            
            <AnimatePresence>
              {showTeamDropdown && (
                <motion.div 
                  className="absolute bottom-full right-0 mb-1 w-36 retro-menu z-10"
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="retro-menu-item text-xs">ADD TO TEAM:</div>
                  
                  {teams.length === 0 ? (
                    <div className="retro-menu-item text-xs">
                      NO TEAMS FOUND
                    </div>
                  ) : (
                    teams.map((team, index) => (
                      <motion.button
                        key={team.id}
                        className={`retro-menu-item block w-full text-left text-xs ${
                          team.pokemons.length >= 6 || team.pokemons.some(p => p.id === pokemon.id)
                            ? 'opacity-50 cursor-not-allowed'
                            : ''
                        } ${index === selectedTeamIndex ? 'bg-retro-dark-blue' : ''}`}
                        onClick={(e) => {
                          if (team.pokemons.length < 6 && !team.pokemons.some(p => p.id === pokemon.id)) {
                            selectTeam(e, team.id);
                          }
                        }}
                        onMouseEnter={() => setSelectedTeamIndex(index)}
                        whileHover={
                          team.pokemons.length >= 6 || team.pokemons.some(p => p.id === pokemon.id)
                            ? {}
                            : { x: 3 }
                        }
                      >
                        <div className="flex justify-between items-center">
                          <span className="truncate max-w-[70%]">{team.name}</span>
                          <span className="text-retro-gray">({team.pokemons.length}/6)</span>
                        </div>
                      </motion.button>
                    ))
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default PokemonCard;