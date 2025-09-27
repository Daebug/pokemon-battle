import { useState, useEffect } from 'react';

/**
 * A development-only component that shows the current screen size and breakpoint
 * Useful for responsive design debugging
 */
const ResponsiveDebug = () => {
  const [screenWidth, setScreenWidth] = useState(window.innerWidth);
  const [screenHeight, setScreenHeight] = useState(window.innerHeight);
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Update dimensions on resize
  useEffect(() => {
    const handleResize = () => {
      setScreenWidth(window.innerWidth);
      setScreenHeight(window.innerHeight);
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  // Determine current breakpoint
  const getBreakpoint = () => {
    if (screenWidth < 640) return 'xs';
    if (screenWidth < 768) return 'sm';
    if (screenWidth < 1024) return 'md';
    if (screenWidth < 1280) return 'lg';
    return 'xl';
  };
  
  // Get color based on breakpoint
  const getBreakpointColor = () => {
    const breakpoint = getBreakpoint();
    switch (breakpoint) {
      case 'xs': return 'bg-pink-500';
      case 'sm': return 'bg-blue-500';
      case 'md': return 'bg-green-500';
      case 'lg': return 'bg-yellow-500';
      case 'xl': return 'bg-purple-500';
      default: return 'bg-gray-500';
    }
  };
  
  return (
    <div className="fixed bottom-4 left-4 z-50 text-white font-mono text-xs">
      <button 
        onClick={() => setIsExpanded(!isExpanded)} 
        className={`${getBreakpointColor()} rounded-full w-6 h-6 flex items-center justify-center shadow-lg hover:scale-110 transition-transform`}
      >
        {isExpanded ? 'x' : '?'}
      </button>
      
      {isExpanded && (
        <div className="mt-2 bg-gray-900 bg-opacity-90 rounded p-2 shadow-lg">
          <div className="grid grid-cols-2 gap-x-2 gap-y-1">
            <span>Width:</span>
            <span className="font-bold">{screenWidth}px</span>
            
            <span>Height:</span>
            <span className="font-bold">{screenHeight}px</span>
            
            <span>Breakpoint:</span>
            <span className={`font-bold ${getBreakpointColor()} px-1 rounded text-center`}>
              {getBreakpoint()}
            </span>
            
            <span>Orientation:</span>
            <span className="font-bold">
              {screenWidth > screenHeight ? 'Landscape' : 'Portrait'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResponsiveDebug;