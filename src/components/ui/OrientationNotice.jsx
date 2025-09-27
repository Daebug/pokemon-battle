import { useState, useEffect } from 'react';

/**
 * Component that displays a notice when the device orientation
 * doesn't match the recommended orientation for the current view
 */
const OrientationNotice = ({ preferredMode = 'portrait' }) => {
  const [showNotice, setShowNotice] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [currentOrientation, setCurrentOrientation] = useState('');

  // Check if user has previously dismissed the notice
  useEffect(() => {
    const hasBeenDismissed = localStorage.getItem('orientation-notice-dismissed') === 'true';
    setDismissed(hasBeenDismissed);
  }, []);

  // Detect device orientation
  useEffect(() => {
    const checkOrientation = () => {
      // Only show on mobile devices
      const isMobileDevice = window.innerWidth <= 768;
      
      if (isMobileDevice) {
        // Determine current orientation
        const isLandscape = window.innerWidth > window.innerHeight;
        setCurrentOrientation(isLandscape ? 'landscape' : 'portrait');
        
        // Show notice when orientation doesn't match preferred mode and not dismissed
        const shouldShow = 
          (preferredMode === 'landscape' && !isLandscape) || 
          (preferredMode === 'portrait' && isLandscape);
        
        setShowNotice(shouldShow && !dismissed);
      } else {
        // Always hide on desktop
        setShowNotice(false);
      }
    };

    // Check on mount with a slight delay to ensure accurate reading
    const initialCheck = setTimeout(checkOrientation, 300);

    // Add event listeners
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', () => {
      // Wait for the orientation change to complete
      setTimeout(checkOrientation, 100);
    });

    // Clean up
    return () => {
      clearTimeout(initialCheck);
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', checkOrientation);
    };
  }, [preferredMode, dismissed]);

  // Handle dismissal
  const dismissNotice = () => {
    setShowNotice(false);
    setDismissed(true);
    localStorage.setItem('orientation-notice-dismissed', 'true');
  };

  if (!showNotice) return null;

  return (
    <div className="fixed inset-0 bg-retro-darkest-green bg-opacity-90 z-50 flex items-center justify-center p-4">
      <div className="bg-gb-lightest border-4 border-gb-dark rounded-lg max-w-sm w-full p-4 relative animate-pulse">
        <button 
          onClick={dismissNotice}
          className="absolute top-2 right-2 w-6 h-6 flex items-center justify-center bg-retro-darkest-red text-white rounded-full"
          aria-label="Close notice"
        >
          ×
        </button>
        
        <div className="text-center">
          <h3 className="text-sm font-bold text-gb-darkest mb-4">ROTATE DEVICE</h3>
          
          <div className="mb-4 flex justify-center">
            {/* Rotation animation icon */}
            <div className="w-16 h-16 relative">
              <div className="absolute inset-0 border-2 border-gb-dark rounded-lg transform transition-transform duration-700 animate-spin"></div>
              <div className="absolute inset-2 bg-retro-light-blue rounded"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-10 h-6 bg-retro-dark-blue rounded-sm transform rotate-90"></div>
              </div>
            </div>
          </div>
          
          <p className="text-xs text-gb-darkest mb-4">
            FOR BEST EXPERIENCE, PLEASE ROTATE YOUR DEVICE TO 
            <span className="font-bold text-retro-blue"> {preferredMode.toUpperCase()} </span> 
            MODE
          </p>
          
          <button
            onClick={dismissNotice}
            className="bg-retro-dark-green hover:bg-retro-green text-white py-2 px-4 rounded text-xs transition-colors font-bold"
          >
            CONTINUE ANYWAY
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrientationNotice;