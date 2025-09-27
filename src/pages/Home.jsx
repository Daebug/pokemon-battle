import { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Search, Zap, Users, Book, Info, Play, Gamepad2, Clock, Heart } from 'lucide-react';
import { getPokemonList, getPokemonByNameOrId } from '../services/pokeApi';

const Home = () => {
  const [featuredPokemon, setFeaturedPokemon] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOption, setSelectedOption] = useState(0);
  const [isWideScreen, setIsWideScreen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();
  
  useEffect(() => {
    const checkScreenWidth = () => {
      setIsWideScreen(window.innerWidth >= 1600);
    };
    
    // Initial check
    checkScreenWidth();
    
    // Add resize listener
    window.addEventListener('resize', checkScreenWidth);
    
    // Clean up
    return () => window.removeEventListener('resize', checkScreenWidth);
  }, []);

  useEffect(() => {
    const loadFeaturedPokemon = async () => {
      try {
        // Get 3 random Pokémon for the featured section
        const randomOffset = Math.floor(Math.random() * 1000);
        const response = await getPokemonList(3, randomOffset);
        
        // Fetch details for each Pokemon
        const detailedPokemon = await Promise.all(
          response.results.map(async (pokemon) => {
            return await getPokemonByNameOrId(pokemon.name);
          })
        );
        
        setFeaturedPokemon(detailedPokemon);
      } catch (error) {
        console.error('Error loading featured Pokémon:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadFeaturedPokemon();
  }, []);
  
  const menuOptions = [
    {
      title: "POKÉDEX",
      icon: <Book size={isWideScreen ? 24 : 16} />,
      path: "/pokedex",
      description: "BROWSE ALL POKEMON DATA",
      color: "blue"
    },
    {
      title: "BATTLE",
      icon: <Zap size={isWideScreen ? 24 : 16} />,
      path: "/battle",
      description: "START A 1V1 BATTLE",
      color: "yellow"
    },
    {
      title: "TEAM BATTLE",
      icon: <Users size={isWideScreen ? 24 : 16} />,
      path: "/team-battle",
      description: "BATTLE WITH FULL TEAMS",
      color: "green"
    },
    {
      title: "MULTIPLAYER",
      icon: <Gamepad2 size={isWideScreen ? 24 : 16} />,
      path: "/multiplayer",
      description: "BATTLE OTHER TRAINERS",
      color: "red"
    },
    {
      title: "TEAMS",
      icon: <Users size={isWideScreen ? 24 : 16} />,
      path: "/teams",
      description: "CREATE & MANAGE TEAMS",
      color: "purple"
    },
    {
      title: "HISTORY",
      icon: <Clock size={isWideScreen ? 24 : 16} />,
      path: "/history",
      description: "CREATE & MANAGE TEAMS",
      color: "purple"
    },
    {
      title: "FAVORITES",
      icon: <Heart size={isWideScreen ? 24 : 16} />,
      path: "/favorites",
      description: "CREATE & MANAGE TEAMS",
      color: "purple"
    }
    ,
    {
      title: "GUIDE",
      icon: <Info size={isWideScreen ? 24 : 16} />,
      path: "/guide",
      description: "LEARN GAME MECHANICS",
      color: "gray"
    }
  ];

  // Handle keyboard navigation for the menu
  useEffect(() => {
    const handleKeyDown = (e) => {
      switch(e.key) {
        case 'ArrowUp':
          setSelectedOption(prev => {
            const newIndex = prev === 0 ? menuOptions.length - 1 : prev - 1;
            // Scroll selected item into view
            if (menuRef.current) {
              const menuItems = menuRef.current.querySelectorAll('.retro-menu-item');
              if (menuItems[newIndex]) {
                menuItems[newIndex].scrollIntoView({ 
                  behavior: 'smooth', 
                  block: 'nearest' 
                });
              }
            }
            return newIndex;
          });
          break;
        case 'ArrowDown':
          setSelectedOption(prev => {
            const newIndex = prev === menuOptions.length - 1 ? 0 : prev + 1;
            // Scroll selected item into view
            if (menuRef.current) {
              const menuItems = menuRef.current.querySelectorAll('.retro-menu-item');
              if (menuItems[newIndex]) {
                menuItems[newIndex].scrollIntoView({ 
                  behavior: 'smooth', 
                  block: 'nearest' 
                });
              }
            }
            return newIndex;
          });
          break;
        case 'Enter':
          if (menuOptions[selectedOption]) {
            navigate(menuOptions[selectedOption].path);
          }
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedOption, menuOptions, navigate]);
  
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Title Screen */}
      <div className="retro-dialog mb-6 text-center">
        <h1 className="text-3xl mb-4 retro-text flex items-center justify-center gap-2">
          <Gamepad2 size={32} className="text-retro-yellow" />
          PokéBattle
        </h1>
        <p className="text-sm mb-6 animate-pulse">PRESS START TO BEGIN YOUR JOURNEY</p>
        
        <div 
          className="pixel-btn btn-green mx-auto w-40 flex items-center justify-center gap-2 cursor-pointer"
          onClick={() => navigate('/pokedex')}
        >
          <Play size={16} />
          <span>START</span>
        </div>
      </div>
      
      {/* Main Menu */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Column: Menu options */}
        <div className="retro-menu overflow-y-auto max-h-96">
          <div className="pixel-card-header">MAIN MENU</div>
          <div className="p-2" ref={menuRef}>
            {menuOptions.map((option, index) => (
              <Link 
                key={index}
                to={option.path}
                className={`retro-menu-item flex items-center group ${selectedOption === index ? 'active' : ''}`}
                onMouseEnter={() => setSelectedOption(index)}
              >
                <div className={`mr-2 p-2 rounded-full bg-retro-${option.color}-500 bg-opacity-20 group-hover:bg-opacity-40 transition-all`}>
                  {option.icon}
                </div>
                <span className="flex-grow">{option.title}</span>
                <ArrowRight 
                  size={16} 
                  className={`opacity-0 group-hover:opacity-100 transition-opacity ${selectedOption === index ? 'opacity-100' : ''}`} 
                />
              </Link>
            ))}
          </div>
        </div>
        
        {/* Right Column: Preview */}
        <div className="retro-dialog">
          <div className="pixel-card-header">INFORMATION</div>
          <div className="p-4">
            {menuOptions[selectedOption] && (
              <>
                <div className="flex items-center gap-3 mb-4">
                  <div className={`p-3 rounded-full bg-retro-${menuOptions[selectedOption].color}-500 bg-opacity-20`}>
                    {menuOptions[selectedOption].icon}
                  </div>
                  <h2 className="text-lg retro-text">{menuOptions[selectedOption].title}</h2>
                </div>
                <p className="text-xs mb-4">{menuOptions[selectedOption].description}</p>
                
                <div className="text-center mt-6">
                  <Link
                    to={menuOptions[selectedOption].path}
                    className="pixel-btn btn-blue inline-flex items-center gap-2"
                  >
                    <span>SELECT</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      
      {/* Featured Pokemon */}
      <div className="retro-menu">
        <div className="pixel-card-header flex justify-between items-center">
          <span>FEATURED POKÉMON</span>
          <Link to="/pokedex" className="text-xs flex items-center gap-1">
            <span>MORE</span>
            <ArrowRight size={10} />
          </Link>
        </div>
        
        <div className="p-4">
          {loading ? (
            <div className="grid grid-cols-3 gap-4">
              {[...Array(3)].map((_, index) => (
                <div 
                  key={index} 
                  className="h-20 bg-retro-dark-blue animate-pulse rounded"
                ></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {featuredPokemon.map(pokemon => (
                <Link 
                  key={pokemon.id} 
                  to={`/pokemon/${pokemon.id}`}
                  className="retro-dialog flex items-center gap-2 p-2 hover:bg-retro-dark-blue transition-colors group"
                >
                  <div className="w-16 h-16 bg-gb-lightest flex items-center justify-center rounded">
                    <img
                      src={pokemon.sprites.front_default}
                      alt={pokemon.name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div>
                    <h3 className="text-xs uppercase font-bold group-hover:text-retro-yellow transition-colors">
                      {pokemon.name}
                    </h3>
                    <p className="text-xs">No.{pokemon.id}</p>
                    <div className="flex gap-1 mt-1">
                      {pokemon.types.map((type, index) => (
                        <span 
                          key={index} 
                          className="type-badge text-[0.5rem]"
                          style={{
                            backgroundColor: `var(--type-${type.name})`,
                            textTransform: 'uppercase'
                          }}
                        >
                          {type.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
      
      {/* Game Instructions */}
      <div className="text-box text-xs">
        <div className="flex items-center gap-2 mb-2">
          <ArrowRight size={12} className="text-retro-yellow" />
          <p>USE ARROW KEYS TO NAVIGATE MENU</p>
        </div>
        <div className="flex items-center gap-2 mb-2">
          <Play size={12} className="text-retro-yellow" />
          <p>PRESS ENTER TO SELECT AN OPTION</p>
        </div>
        <div className="flex items-center gap-2">
          <Info size={12} className="text-retro-yellow" />
          <p>EXPLORE THE POKÉMON WORLD!</p>
        </div>
      </div>
    </div>
  );
};

export default Home;