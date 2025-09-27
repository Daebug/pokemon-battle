import { useState, useEffect } from 'react';

const Loading = ({ message = "LOADING...", size = "medium" }) => {
  const [dots, setDots] = useState("");
  
  // Create animated dots
  useEffect(() => {
    const interval = setInterval(() => {
      setDots(prev => {
        if (prev.length >= 3) return "";
        return prev + ".";
      });
    }, 500);
    
    return () => clearInterval(interval);
  }, []);
  
  // Define sizes
  const sizes = {
    small: {
      container: "h-32",
      pokeball: "w-8 h-8",
      dot: "w-2 h-2",
      text: "text-xs"
    },
    medium: {
      container: "h-48",
      pokeball: "w-12 h-12",
      dot: "w-3 h-3",
      text: "text-sm"
    },
    large: {
      container: "h-64",
      pokeball: "w-16 h-16",
      dot: "w-4 h-4",
      text: "text-base"
    }
  };
  
  const { container, pokeball, dot, text } = sizes[size] || sizes.medium;
  
  return (
    <div className={`retro-dialog flex flex-col items-center justify-center ${container}`}>
      <div className="relative animate-spin-slow mb-4">
        {/* Pokeball */}
        <div className={`${pokeball} relative`}>
          <div className="absolute inset-0 overflow-hidden rounded-full">
            <div className="w-full h-1/2 bg-red-600"></div>
            <div className="w-full h-1/2 bg-white"></div>
            <div className="absolute inset-0 w-full h-full border-4 border-black rounded-full"></div>
            <div className="absolute top-1/2 left-0 w-full h-[10%] bg-black" style={{ transform: 'translateY(-50%)' }}></div>
            <div className="absolute top-1/2 left-1/2 w-1/3 h-1/3 bg-white rounded-full border-4 border-black" style={{ transform: 'translate(-50%, -50%)' }}></div>
            <div className="absolute top-1/2 left-1/2 w-1/5 h-1/5 bg-white rounded-full" style={{ transform: 'translate(-50%, -50%)' }}></div>
          </div>
        </div>
      </div>
      
      <div className={`${text} flex items-center`}>
        <span>{message}</span>
        <span className="min-w-8 text-left">{dots}</span>
      </div>
      
      {/* Progress dots */}
      <div className="flex gap-2 mt-4">
        {[...Array(3)].map((_, i) => (
          <div 
            key={i} 
            className={`${dot} rounded-full ${dots.length > i ? 'bg-blue-400' : 'bg-blue-900'}`}
          />
        ))}
      </div>
      
      <style jsx>{`
        @keyframes spin-slow {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        .animate-spin-slow {
          animation: spin-slow 2s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default Loading;