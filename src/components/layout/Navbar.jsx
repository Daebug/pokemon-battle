import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Home, Book, Zap, Users, Clock, Heart, Info, ChevronDown, Trophy, Gamepad2 } from 'lucide-react';

const Navbar = () => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [battleMenuOpen, setBattleMenuOpen] = useState(false);
  const [selectedTab, setSelectedTab] = useState(0);
  const [isWideScreen, setIsWideScreen] = useState(false);
  const navRef = useRef(null);

  useEffect(() => {
    // Set selected tab based on location
    const path = location.pathname;
    if (path === '/') setSelectedTab(0);
    else if (path === '/pokedex') setSelectedTab(1);
    else if (path === '/teams') setSelectedTab(2);
    else if (path.includes('/battle') || path === '/team-battle' || path === '/multiplayer') setSelectedTab(3);
    else if (path === '/history') setSelectedTab(4);
    else if (path === '/favorites') setSelectedTab(5);
    else if (path === '/guide') setSelectedTab(6);
    else setSelectedTab(-1);
  }, [location]);

  // Screen size detection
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

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (battleMenuOpen && !e.target.closest('.battle-menu-container')) {
        setBattleMenuOpen(false);
      }
    };

    document.addEventListener('click', handleOutsideClick);
    return () => {
      document.removeEventListener('click', handleOutsideClick);
    };
  }, [battleMenuOpen]);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const toggleBattleMenu = (e) => {
    e.stopPropagation();
    setBattleMenuOpen(!battleMenuOpen);
  };

  const closeMenus = () => {
    setIsOpen(false);
    setBattleMenuOpen(false);
  };

  const navLinks = [
    { path: '/', name: 'HOME', icon: <Home size={isWideScreen ? 24 : 16} /> },
    { path: '/pokedex', name: 'POKEDEX', icon: <Book size={isWideScreen ? 24 : 16} /> },
    { path: '/teams', name: 'TEAMS', icon: <Users size={isWideScreen ? 24 : 16} /> },
    { path: null, name: 'BATTLE', icon: <Zap size={isWideScreen ? 24 : 16} />, hasSubmenu: true },
    { path: '/history', name: 'HISTORY', icon: <Clock size={isWideScreen ? 24 : 16} /> },
    { path: '/favorites', name: 'FAVS', icon: <Heart size={isWideScreen ? 24 : 16} /> },
    { path: '/guide', name: 'GUIDE', icon: <Info size={isWideScreen ? 24 : 16} /> },
  ];

  const battleLinks = [
    { path: '/battle', name: '1v1 BATTLE', icon: <Zap size={16} /> },
    { path: '/team-battle', name: 'TEAM BATTLE', icon: <Users size={16} /> },
    { path: '/multiplayer', name: 'MULTIPLAYER', icon: <Gamepad2 size={16} /> },
  ];

  // In-component styles for wide screens (will be applied directly)
  const wideScreenStyles = {
    iconContainer: (index) => ({
      position: 'relative',
      backgroundColor: 'var(--retro-black)',
      borderRadius: '50%',
      padding: isWideScreen ? '10px' : '4px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'all 0.3s ease',
      border: selectedTab === index 
        ? '2px solid var(--retro-yellow)' 
        : '2px solid var(--retro-dark-blue)',
    }),
    activeIcon: {
      color: 'var(--retro-yellow)',
      filter: 'drop-shadow(0 0 5px var(--retro-yellow))'
    }
  };

  return (
    <nav className="retro-menu mb-4" ref={navRef}>
      <div className="max-w-screen-2xl mx-auto px-2 sm:px-4 lg:px-6 xl:px-8 2xl:px-10">
        <div className="flex justify-between items-center">
          <Link to="/" className="flex items-center gap-2" onClick={closeMenus}>
            <div className="text-xl md:text-2xl xl:text-3xl font-bold retro-text flex items-center">
              <div className="inline-block w-8 h-8 md:w-10 md:h-10 xl:w-12 xl:h-12 bg-retro-darkest-green rounded-full flex items-center justify-center mr-2">
                <Trophy size={isWideScreen ? 28 : 20} className="text-retro-yellow" />
              </div>
              <span className="inline-block transform -rotate-12">P</span>
              <span>okéBattle</span>
            </div>
          </Link>

          {/* Mobile Menu Button */}
          <button 
            className={`md:hidden p-2 ${isOpen ? 'bg-gb-dark' : 'bg-gb-darkest'}`} 
            onClick={toggleMenu}
            aria-label="Toggle menu"
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:block mt-4">
          <ul className="flex flex-wrap justify-center lg:justify-start gap-2 md:gap-3 lg:gap-4 xl:gap-6 2xl:gap-8">
            {navLinks.map((link, index) => (
              <li key={index} className={`relative ${isWideScreen ? 'transform transition-all duration-200 hover:scale-110' : ''}`}>
                {link.hasSubmenu ? (
                  <div className="relative battle-menu-container">
                    <button
                      onClick={toggleBattleMenu}
                      className={`retro-menu-item flex items-center gap-1 md:gap-2 lg:gap-3 md:px-3 lg:px-4 ${
                        selectedTab === index ? 'active' : ''
                      }`}
                    >
                      {/* Icon with conditional styles for wide screens */}
                      <div 
                        style={isWideScreen ? {
                          ...wideScreenStyles.iconContainer(index),
                          ...(selectedTab === index ? wideScreenStyles.activeIcon : {})
                        } : {}}
                        className={`flex items-center justify-center transition-all ${
                          selectedTab === index && isWideScreen ? 'animate-pulse' : ''
                        }`}
                      >
                        {link.icon}
                      </div>
                      
                      {/* Text label with conditional display */}
                      <span 
                        className={`md:text-xs lg:text-sm ${isWideScreen ? 'max-xl:hidden' : ''}`}
                      >
                        {link.name}
                      </span>
                      
                      {/* Only show tooltip in wide screen mode */}
                      {isWideScreen && (
                        <div 
                          className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 bg-retro-dark-blue px-2 py-1 text-xs border-2 border-retro-light-green rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none z-20"
                          style={{
                            opacity: 0,
                            visibility: 'hidden',
                            transition: 'opacity 0.2s, visibility 0.2s'
                          }}
                        >
                          {link.name}
                        </div>
                      )}
                      
                      <ChevronDown className="w-3 h-3 md:w-4 md:h-4 transition-transform" 
                        style={{
                          transform: battleMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)'
                        }}
                      />
                    </button>

                    {battleMenuOpen && (
                      <div className="absolute left-0 mt-1 w-48 retro-menu z-20 shadow-lg">
                        {battleLinks.map((sublink, subIndex) => (
                          <Link
                            key={subIndex}
                            to={sublink.path}
                            className="retro-menu-item block md:text-xs lg:text-sm hover:bg-retro-dark-blue transition-colors"
                            onClick={() => {
                              setBattleMenuOpen(false);
                            }}
                          >
                            <div className="flex items-center gap-2">
                              {sublink.icon}
                              <span>{sublink.name}</span>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    to={link.path}
                    className={`retro-menu-item flex items-center gap-1 md:gap-2 lg:gap-3 md:px-3 lg:px-4 ${
                      selectedTab === index ? 'active' : ''
                    }`}
                  >
                    {/* Icon with conditional styles for wide screens */}
                    <div 
                      style={isWideScreen ? {
                        ...wideScreenStyles.iconContainer(index),
                        ...(selectedTab === index ? wideScreenStyles.activeIcon : {})
                      } : {}}
                      className={`flex items-center justify-center transition-all ${
                        selectedTab === index && isWideScreen ? 'animate-pulse' : ''
                      }`}
                    >
                      {link.icon}
                    </div>
                    
                    {/* Text label with conditional display */}
                    <span 
                      className={`md:text-xs lg:text-sm ${isWideScreen ? 'max-xl:hidden' : ''}`}
                    >
                      {link.name}
                    </span>
                    
                    {/* Only show tooltip in wide screen mode */}
                    {isWideScreen && (
                      <div 
                        className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 bg-retro-dark-blue px-2 py-1 text-xs border-2 border-retro-light-green rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none z-20"
                        style={{
                          opacity: 0,
                          visibility: 'hidden',
                          transition: 'opacity 0.2s, visibility 0.2s'
                        }}
                      >
                        {link.name}
                      </div>
                    )}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden mt-4 retro-menu">
            <ul className="space-y-2">
              {navLinks.map((link, index) => (
                <li key={index} className="relative">
                  {link.hasSubmenu ? (
                    <>
                      <button
                        onClick={toggleBattleMenu}
                        className={`retro-menu-item w-full text-left flex items-center justify-between ${
                          selectedTab === index ? 'active' : ''
                        }`}
                      >
                        <div className="flex items-center gap-1">
                          {link.icon}
                          <span>{link.name}</span>
                        </div>
                        <ChevronDown 
                          size={12} 
                          className="transition-transform"
                          style={{
                            transform: battleMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)'
                          }}
                        />
                      </button>

                      {battleMenuOpen && (
                        <div className="mt-1 pl-4 space-y-1">
                          {battleLinks.map((sublink, subIndex) => (
                            <Link
                              key={subIndex}
                              to={sublink.path}
                              className="retro-menu-item block"
                              onClick={closeMenus}
                            >
                              <div className="flex items-center gap-2">
                                {sublink.icon}
                                <span>{sublink.name}</span>
                              </div>
                            </Link>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <Link
                      to={link.path}
                      className={`retro-menu-item flex items-center gap-1 ${
                        selectedTab === index ? 'active' : ''
                      }`}
                      onClick={closeMenus}
                    >
                      {link.icon}
                      <span>{link.name}</span>
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      
      {/* CSS for wide screens that will be injected directly */}
      {isWideScreen && (
        <style>
          {`
          /* Wide screen hover effects */
          .retro-menu li:hover > a > div,
          .retro-menu li:hover > div > button > div {
            transform: translateY(-3px);
            box-shadow: 0 6px 12px rgba(0, 0, 0, 0.3);
          }
          
          /* Active icon pulse animation */
          @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.1); }
            100% { transform: scale(1); }
          }
          
          .animate-pulse {
            animation: pulse 2s infinite;
          }
          `}
        </style>
      )}
    </nav>
  );
};

export default Navbar