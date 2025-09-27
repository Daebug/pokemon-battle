import { Link } from 'react-router-dom';
import { Home, Search, AlertTriangle } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="retro-dialog p-6 text-center">
      <div className="mb-6">
        <div className="w-16 h-16 bg-retro-dark-red flex items-center justify-center mx-auto">
          <AlertTriangle size={32} className="text-retro-light-green" />
        </div>
      </div>
      
      <h1 className="text-xl mb-4 retro-text">ERROR 404</h1>
      
      <div className="text-xs mb-8 max-w-md mx-auto">
        <p className="mb-2">THIS AREA CANNOT BE ACCESSED</p>
        <p>THE POKEMON HAS FLED INTO THE TALL GRASS</p>
      </div>
      
      <div className="text-box text-xs mb-8">
        <p>PRESS A TO RETURN TO THE MAIN MENU</p>
        <p>PRESS B TO SEARCH THE POKEDEX</p>
      </div>
      
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link
          to="/"
          className="pixel-btn btn-blue text-xs"
        >
          <Home size={14} />
          <span>MAIN MENU</span>
        </Link>
        
        <Link
          to="/pokedex"
          className="pixel-btn btn-green text-xs"
        >
          <Search size={14} />
          <span>SEARCH POKEDEX</span>
        </Link>
      </div>
      
      <div className="mt-8 flex justify-center gap-4">
        <img
          src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png"
          alt="Pikachu"
          className="w-12 h-12 object-contain filter grayscale opacity-50"
        />
        <img
          src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png"
          alt="Bulbasaur"
          className="w-12 h-12 object-contain filter grayscale opacity-50"
        />
        <img
          src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/7.png"
          alt="Squirtle"
          className="w-12 h-12 object-contain filter grayscale opacity-50"
        />
      </div>
    </div>
  );
};

export default NotFound;