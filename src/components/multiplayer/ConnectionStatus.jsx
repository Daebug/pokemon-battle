import { useState, useEffect } from 'react';
import { getSocket } from '../../services/socketService';
import { Wifi, WifiOff, ThumbsUp, LucideLoader } from 'lucide-react';

const ConnectionStatus = () => {
  const [status, setStatus] = useState('connecting');
  const [showBanner, setShowBanner] = useState(true);

  useEffect(() => {
    const socket = getSocket();
    
    const handleConnect = () => {
      setStatus('connected');
      // Auto-hide the success banner after 3 seconds
      setTimeout(() => {
        setShowBanner(false);
      }, 3000);
    };
    
    const handleDisconnect = () => {
      setStatus('disconnected');
      setShowBanner(true);
    };
    
    const handleConnectError = () => {
      setStatus('error');
      setShowBanner(true);
    };
    
    // Add event listeners
    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect_error', handleConnectError);
    
    // Check current connection status
    if (socket.connected) {
      setStatus('connected');
      // Auto-hide the success banner after 3 seconds
      setTimeout(() => {
        setShowBanner(false);
      }, 3000);
    }
    
    // Clean up event listeners
    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('connect_error', handleConnectError);
    };
  }, []);

  if (!showBanner) return null;

  // Determine banner style based on status
  let icon, message, bannerClass;
  switch (status) {
    case 'connected':
      icon = <ThumbsUp size={18} className="text-green-400" />;
      message = "Connected to server";
      bannerClass = "bg-green-900 border-green-500";
      break;
    case 'disconnected':
      icon = <WifiOff size={18} className="text-red-400" />;
      message = "Disconnected from server. Reconnecting...";
      bannerClass = "bg-red-900 border-red-500";
      break;
    case 'error':
      icon = <WifiOff size={18} className="text-red-400" />;
      message = "Connection error. Please check your network.";
      bannerClass = "bg-red-900 border-red-500";
      break;
    default:
      icon = <LucideLoader size={18} className="text-blue-400 animate-spin" />;
      message = "Connecting to server...";
      bannerClass = "bg-blue-900 border-blue-500";
  }

  return (
    <div className={`fixed bottom-4 left-4 z-50 ${bannerClass} border-l-4 py-2 px-4 rounded-r-lg shadow-lg flex items-center gap-2 max-w-xs`}>
      {icon}
      <span className="text-sm text-white">{message}</span>
      
      {status !== 'connecting' && (
        <button 
          onClick={() => setShowBanner(false)}
          className="ml-2 text-gray-300 hover:text-white"
        >
          ×
        </button>
      )}
    </div>
  );
};

export default ConnectionStatus;