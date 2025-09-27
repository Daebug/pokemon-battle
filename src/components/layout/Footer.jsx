import { Heart, Github, Gamepad2 } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="mt-4">
      <div className="retro-menu py-3 px-4 rounded-t-lg">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="mb-3 md:mb-0">
            <div className="flex items-center justify-center md:justify-start gap-2 text-xs">
              <img 
                src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png" 
                alt="Pikachu" 
                className="w-6 h-6 object-contain" 
              />
              <span>MADE WITH DUGO, PAWIS, KALAGUT</span>
            
              <span>AND</span>
              <a 
                href="https://pokeapi.co/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-400 hover:text-blue-300"
              >
                POKEAPI
              </a>
            </div>
            <p className="text-xs mt-1 text-center md:text-left">
              © 2025 POKÉMON™ NINTENDO/GAME FREAK
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex gap-2 items-center">
              <div className="w-6 h-6 bg-green-600 rounded-full flex items-center justify-center text-white text-xs">A</div>
              <span className="text-xs">START</span>
            </div>
            
            <div className="flex gap-2 items-center">
              <div className="w-6 h-6 bg-red-600 rounded-full flex items-center justify-center text-white text-xs">B</div>
              <span className="text-xs">BACK</span>
            </div>
          </div>
        </div>
        
        <div className="mt-2 pt-2 border-t border-blue-800 text-center">
          <p className="text-xs flex items-center justify-center gap-1">
            <Gamepad2 size={12} className="text-blue-400" />
            <span>USE ARROW KEYS TO NAVIGATE • CLICK GALE FOR HELP</span>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;