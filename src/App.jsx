import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Home from './pages/Home';
import Pokedex from './pages/Pokedex';
import PokemonDetail from './pages/PokemonDetail';
import TeamBuilder from './pages/TeamBuilder';
import Battle from './pages/Battle';
import TeamBattle from './pages/TeamBattle';
import Multiplayer from './pages/Multiplayer';
import History from './pages/History';
import Guide from './pages/Guide';
import Favorites from './pages/Favorites';
import NotFound from './pages/NotFound';
import Gale from './components/ui/Gale';
import OrientationNotice from './components/ui/OrientationNotice';
import ResponsiveDebug from './components/ui/ResponsiveDebug';
import { FavoritesProvider } from './contexts/FavoritesContext';
import { TeamsProvider } from './contexts/TeamsContext';
import { HistoryProvider } from './contexts/HistoryContext';
import { DifficultyProvider } from './contexts/DifficultyContext';

// Starter Pokemon sprites for loading animation
const STARTER_POKEMON = [
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png",  // Bulbasaur
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/4.png",  // Charmander
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/7.png",  // Squirtle
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png", // Pikachu
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/133.png" // Eevee
];

function App() {
  const [showGale, setShowGale] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [activePokemon, setActivePokemon] = useState(0);
  const [loadingPhase, setLoadingPhase] = useState(1);
  
  // Responsive state
  const [currentPath, setCurrentPath] = useState('');
  const [isMobileView, setIsMobileView] = useState(false);
  
  // Detect route changes to apply appropriate orientation preferences
  useEffect(() => {
    const handleRouteChange = () => {
      setCurrentPath(window.location.pathname);
    };
    
    // Set initial path
    handleRouteChange();
    
    // Listen for route changes
    window.addEventListener('popstate', handleRouteChange);
    
    return () => {
      window.removeEventListener('popstate', handleRouteChange);
    };
  }, []);
  
  // Check if we're on a mobile device
  useEffect(() => {
    const checkMobileView = () => {
      setIsMobileView(window.innerWidth < 768);
    };
    
    // Initial check
    checkMobileView();
    
    // Listen for resize events
    window.addEventListener('resize', checkMobileView);
    
    return () => {
      window.removeEventListener('resize', checkMobileView);
    };
  }, []);
  
  // Determine preferred orientation based on current route
  const getPreferredOrientation = () => {
    // Routes that work better in landscape on mobile
    const landscapeRoutes = ['/battle', '/team-battle', '/multiplayer'];
    
    return landscapeRoutes.some(route => currentPath.startsWith(route)) 
      ? 'landscape' 
      : 'portrait';
  };
  
  // Enhanced loading animation
  useEffect(() => {
    // Simulate loading progress
    const progressInterval = setInterval(() => {
      setLoadingProgress(prev => {
        const newProgress = prev + Math.random() * 10;
        return newProgress >= 100 ? 100 : newProgress;
      });
    }, 200);
    
    // Cycle through Pokemon sprites during loading
    const pokemonInterval = setInterval(() => {
      setActivePokemon(prev => (prev + 1) % STARTER_POKEMON.length);
    }, 800);
    
    // Loading phase transition
    const phaseInterval = setInterval(() => {
      setLoadingPhase(prev => prev < 3 ? prev + 1 : prev);
    }, 1500);
    
    // Complete loading
    const loadTimer = setTimeout(() => {
      setIsLoading(false);
    }, 3000);
    
    // Auto-hide Gale after delay
    const galeTimer = setTimeout(() => {
      setShowGale(false);
    }, 10000);
    
    return () => {
      clearInterval(progressInterval);
      clearInterval(pokemonInterval);
      clearInterval(phaseInterval);
      clearTimeout(loadTimer);
      clearTimeout(galeTimer);
    };
  }, []);

  // Game Boot Screen
  if (isLoading) {
    return (
      <div className="game-container flex flex-col items-center justify-center min-h-screen p-4 bg-retro-darkest-green">
        <div className="gameboy-frame max-w-md w-full border-8 border-gb-dark rounded-lg bg-gb-lightest p-4 relative overflow-hidden">
          {/* Loading phase transition effects */}
          <div className={`absolute inset-0 bg-black transition-opacity duration-300 ${loadingPhase > 1 ? 'opacity-0' : 'opacity-100'}`}></div>
          
          <div className="text-center p-4 relative z-10">
            {/* Game title with animated shadow */}
            <h1 className="text-xl sm:text-2xl mb-4 font-bold text-gb-darkest animate-pulse">
              PokéBattle
            </h1>
            
            {/* Pokemon sprite carousel */}
            <div className="flex justify-center mb-6 relative h-24">
              {STARTER_POKEMON.map((sprite, index) => (
                <div 
                  key={index}
                  className={`absolute transition-all duration-300 ${
                    index === activePokemon 
                      ? 'opacity-100 scale-100 transform-none' 
                      : 'opacity-0 scale-75 translate-x-8'
                  }`}
                >
                  <img 
                    src={sprite} 
                    alt="Pokemon" 
                    className="w-24 h-24 object-contain animate-bounce" 
                  />
                </div>
              ))}
            </div>
            
            {/* Loading progress bar */}
            <div className="w-full h-3 bg-gb-darkest rounded-full mb-3 overflow-hidden">
              <div 
                className="h-full bg-retro-green transition-all duration-200 ease-out rounded-full"
                style={{ width: `${loadingProgress}%` }}
              ></div>
            </div>
            
            {/* Loading phase messages */}
            <div className="h-6 overflow-hidden relative">
              <p className={`text-xs transition-all duration-300 absolute w-full ${loadingPhase === 1 ? 'opacity-100 transform-none' : 'opacity-0 -translate-y-6'}`}>
                LOADING GAME DATA...
              </p>
              <p className={`text-xs transition-all duration-300 absolute w-full ${loadingPhase === 2 ? 'opacity-100 transform-none' : 'opacity-0 translate-y-6'}`}>
                PREPARING POKEMON...
              </p>
              <p className={`text-xs transition-all duration-300 absolute w-full ${loadingPhase === 3 ? 'opacity-100 transform-none' : 'opacity-0 translate-y-6'}`}>
                READY TO BATTLE!
              </p>
            </div>
          </div>
          
          {/* GameBoy-style controls visualization */}
          <div className="absolute bottom-2 right-2 flex space-x-1">
            <div className="w-3 h-3 rounded-full bg-retro-dark-red"></div>
            <div className="w-3 h-3 rounded-full bg-retro-dark-red"></div>
          </div>
        </div>
        
        {/* Version info */}
        <p className="text-xs text-retro-light-green mt-4 text-center">
          POKEMON BATTLE SIMULATOR v1.0
        </p>
      </div>
    );
  }

  return (
    <Router>
      <DifficultyProvider>
        <FavoritesProvider>
          <TeamsProvider>
            <HistoryProvider>
              {/* Main layout container */}
              <div className="game-container scanlines min-h-screen flex flex-col relative bg-retro-darkest-green">
                {/* Responsive orientation notice for mobile */}
                {isMobileView && (
                  <OrientationNotice preferredMode={getPreferredOrientation()} />
                )}
                
                {/* Development-only responsive debug tool */}
                {import.meta.env.DEV && <ResponsiveDebug />}
                
                <Navbar />
                
                <main className="game-screen retro-gradient flex-grow overflow-y-auto relative">
                  {/* Gale assistant with improved responsiveness */}
                  {showGale && <Gale onClose={() => setShowGale(false)} />}
                  
                  {/* Page content with responsive container */}
                  <div className="mx-auto w-full px-2 sm:px-4 md:px-6 lg:px-8 max-w-7xl">
                    <Routes>
                      <Route path="/" element={<Home />} />
                      <Route path="/pokedex" element={<Pokedex />} />
                      <Route path="/pokemon/:id" element={<PokemonDetail />} />
                      <Route path="/teams" element={<TeamBuilder />} />
                      <Route path="/battle" element={<Battle />} />
                      <Route path="/team-battle" element={<TeamBattle />} />
                      <Route path="/multiplayer" element={<Multiplayer />} />
                      <Route path="/history" element={<History />} />
                      <Route path="/favorites" element={<Favorites />} />
                      <Route path="/guide" element={<Guide />} />
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </div>
                </main>
                
                <div className="retro-border-top"></div>
                <Footer />
              </div>
            </HistoryProvider>
          </TeamsProvider>
        </FavoritesProvider>
      </DifficultyProvider>
    </Router>
  );
}

export default App;