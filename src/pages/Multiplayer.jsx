import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, Plus, QrCode, Link, Copy, Check, X, 
  ArrowRight, Zap, Shield, RefreshCw, AlertTriangle, 
  DoorOpen, WifiOff, Loader, Volume2, VolumeX,Save
} from 'lucide-react';
import { getPokemonList } from '../services/pokeApi';
import { executeTurn } from '../services/battleService';
import { useHistory } from '../contexts/HistoryContext';
import { useDifficulty } from '../contexts/DifficultyContext';
import TypeBadge from '../components/ui/TypeBadge';
import QRCodeGenerator from '../components/multiplayer/QRCodeGenerator';
import ConnectionStatus from '../components/multiplayer/ConnectionStatus';
import * as socketService from '../services/socketService';
import { motion, AnimatePresence } from 'framer-motion';

const Multiplayer = () => {
  const navigate = useNavigate();
  const { addBattleRecord } = useHistory();
  const { getDifficultyAdjusters } = useDifficulty();
  const battleLogRef = useRef(null);
  
  const [mode, setMode] = useState('welcome'); // welcome, host, join, battle
  const [playerName, setPlayerName] = useState(() => {
    return localStorage.getItem('pokemon-player-name') || '';
  });
  const [sessionId, setSessionId] = useState('');
  const [sessionUrl, setSessionUrl] = useState('');
  const [linkCopied, setLinkCopied] = useState(false);
  const [isHost, setIsHost] = useState(false);
  
  const [playerTeam, setPlayerTeam] = useState([]);
  const [opponentTeam, setOpponentTeam] = useState([]);
  const [opponentName, setOpponentName] = useState('');
  
  const [availablePokemon, setAvailablePokemon] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedPokemonIndex, setSelectedPokemonIndex] = useState(0);
  
  const [battleStarted, setBattleStarted] = useState(false);
  const [battleEnded, setBattleEnded] = useState(false);
  const [battleWinner, setBattleWinner] = useState(null);
  const [battleLog, setBattleLog] = useState([]);
  const [currentTurn, setCurrentTurn] = useState(0);
  
  const [playerHP, setPlayerHP] = useState([]);
  const [opponentHP, setOpponentHP] = useState([]);
  const [activePlayerPokemon, setActivePlayerPokemon] = useState(0);
  const [activeOpponentPokemon, setActiveOpponentPokemon] = useState(0);
  
  const [playerReady, setPlayerReady] = useState(false);
  const [opponentReady, setOpponentReady] = useState(false);
  
  const [selectedMove, setSelectedMove] = useState(null);
  const [opponentSelectedMove, setOpponentSelectedMove] = useState(null);
  const [turnInProgress, setTurnInProgress] = useState(false);
  
  const [errorMessage, setErrorMessage] = useState(null);
  const [isReconnecting, setIsReconnecting] = useState(false);
  const [reconnectionAttempts, setReconnectionAttempts] = useState(0);
  const [opponentDisconnected, setOpponentDisconnected] = useState(false);
  
  const [soundEnabled, setSoundEnabled] = useState(() => {
    return localStorage.getItem('pokemon-sound-enabled') !== 'false';
  });
  const [battleAnimation, setBattleAnimation] = useState(null);
  
  // Audio references
  const battleStartSound = useRef(null);
  const attackSound = useRef(null);
  const hitSound = useRef(null);
  const faintSound = useRef(null);
  const victorySound = useRef(null);
  const fleeSound = useRef(null);
  
  // Initialize sound effects
  useEffect(() => {
    // Only create audio objects if sound is enabled
    if (soundEnabled) {
      battleStartSound.current = new Audio('/sounds/battle-start.mp3');
      attackSound.current = new Audio('/sounds/attack.mp3');
      hitSound.current = new Audio('/sounds/hit.mp3');
      faintSound.current = new Audio('/sounds/faint.mp3');
      victorySound.current = new Audio('/sounds/victory.mp3');
      fleeSound.current = new Audio('/sounds/flee.mp3');
      
      // Preload sounds
      [battleStartSound, attackSound, hitSound, faintSound, victorySound, fleeSound].forEach(sound => {
        if (sound.current) {
          sound.current.load();
        }
      });
    }
    
    return () => {
      // Cleanup sounds
      [battleStartSound, attackSound, hitSound, faintSound, victorySound, fleeSound].forEach(sound => {
        if (sound.current) {
          sound.current.pause();
          sound.current.currentTime = 0;
        }
      });
    };
  }, [soundEnabled]);
  
  // Play sound helper function
  const playSound = (soundRef) => {
    if (soundEnabled && soundRef.current) {
      soundRef.current.currentTime = 0;
      soundRef.current.play().catch(e => console.error("Error playing sound:", e));
    }
  };
  
  // Toggle sound setting
  const toggleSound = () => {
    const newSetting = !soundEnabled;
    setSoundEnabled(newSetting);
    localStorage.setItem('pokemon-sound-enabled', newSetting.toString());
  };

  // Initialize socket connection when component mounts
  useEffect(() => {
    socketService.initSocket();
    
    return () => {
      // Clean up socket event listeners
      socketService.cleanup();
      
      // If in a battle and not ended normally, save as a flee
      if (battleStarted && !battleEnded && sessionId) {
        handleFleeBattle(true);
      }
    };
  }, []);
  
  // Save player name to localStorage whenever it changes
  useEffect(() => {
    if (playerName.trim()) {
      localStorage.setItem('pokemon-player-name', playerName);
    }
  }, [playerName]);
  
  // Load pokemon for team selection
  useEffect(() => {
    if ((mode === 'host' || mode === 'join') && !battleStarted) {
      loadPokemon();
    }
  }, [mode, currentPage, searchTerm]);
  
  // Attempt to reconnect automatically
  useEffect(() => {
    if (isReconnecting && sessionId && reconnectionAttempts < 5) {
      const reconnect = async () => {
        try {
          // Wait before attempting reconnection
          await new Promise(resolve => setTimeout(resolve, 2000));
          
          // Attempt to rejoin the session
          if (isHost) {
            await socketService.createMultiplayerSession({ name: playerName });
          } else {
            await socketService.joinMultiplayerSession(sessionId, playerName);
          }
          
          setIsReconnecting(false);
          setReconnectionAttempts(0);
          
          // Let the user know connection is restored
          setBattleLog(prev => [...prev, {
            message: "CONNECTION RESTORED!",
            type: "success"
          }]);
          
        } catch (error) {
          console.error('Reconnection attempt failed:', error);
          
          // Increment attempts and try again
          setReconnectionAttempts(prev => prev + 1);
        }
      };
      
      reconnect();
    } else if (reconnectionAttempts >= 5) {
      // Too many failed attempts
      setIsReconnecting(false);
      
      // Show error and allow manual reconnect
      setErrorMessage("COULDN'T RECONNECT TO BATTLE. TRY MANUAL RECONNECTION OR START A NEW BATTLE.");
    }
  }, [isReconnecting, reconnectionAttempts, sessionId, isHost, playerName]);
  
  // Scroll battle log to bottom when new messages appear
  useEffect(() => {
    if (battleLogRef.current) {
      battleLogRef.current.scrollTop = battleLogRef.current.scrollHeight;
    }
  }, [battleLog]);
  
  // Set up socket event listeners for session updates
  useEffect(() => {
    if (sessionId) {
      // Socket disconnection handler
      const handleDisconnect = () => {
        // Start reconnection process
        setIsReconnecting(true);
        
        // Add to battle log
        setBattleLog(prev => [...prev, {
          message: "CONNECTION LOST. ATTEMPTING TO RECONNECT...",
          type: "error"
        }]);
      };
      
      // Socket reconnection handler
      const handleReconnect = () => {
        setIsReconnecting(false);
        setReconnectionAttempts(0);
        
        // Add to battle log
        setBattleLog(prev => [...prev, {
          message: "RECONNECTED TO SERVER!",
          type: "success"
        }]);
      };
      
      // Player joined event handler
      const playerJoinedCleanup = socketService.onPlayerJoined(({ sessionData }) => {
        if (isHost) {
          setOpponentName(sessionData.guest.name);
          setOpponentTeam(sessionData.guest.team);
          setOpponentReady(sessionData.guest.ready);
          
          // Show welcome message
          setBattleLog(prev => [...prev, {
            message: `${sessionData.guest.name} HAS JOINED THE BATTLE!`,
            type: 'info'
          }]);
          
          // Reset opponent disconnected state if they reconnect
          setOpponentDisconnected(false);
        }
      });
      
      // Session updated event handler
      const sessionUpdatedCleanup = socketService.onSessionUpdated(({ sessionData }) => {
        if (isHost) {
          // Update opponent data
          setOpponentTeam(sessionData.guest.team);
          setOpponentReady(sessionData.guest.ready);
          
          if (battleStarted) {
            setOpponentHP(sessionData.guest.hp);
            setActiveOpponentPokemon(sessionData.guest.activePokemon);
            setOpponentSelectedMove(sessionData.guest.selectedMove);
          }
        } else {
          // Update opponent (host) data
          setOpponentTeam(sessionData.host.team);
          setOpponentReady(sessionData.host.ready);
          
          if (battleStarted) {
            setOpponentHP(sessionData.host.hp);
            setActiveOpponentPokemon(sessionData.host.activePokemon);
            setOpponentSelectedMove(sessionData.host.selectedMove);
          }
        }
      });
      
      // Battle updated event handler
      const battleUpdatedCleanup = socketService.onBattleUpdated(({ sessionData }) => {
        if (sessionData.battleStarted && !battleStarted) {
          setBattleStarted(true);
          setBattleLog(sessionData.battleLog);
          setCurrentTurn(sessionData.currentTurn || 0);
          playSound(battleStartSound);
        }
        
        if (sessionData.battleEnded && !battleEnded) {
          setBattleEnded(true);
          setBattleWinner(sessionData.battleWinner);
          setBattleLog(sessionData.battleLog);
          
          // Play appropriate sound effect
          if (sessionData.battleWinner === (isHost ? 'host' : 'guest')) {
            playSound(victorySound);
          } else if (sessionData.battleWinner !== 'flee') {
            playSound(faintSound);
          }
        } else {
          setBattleLog(sessionData.battleLog);
          setCurrentTurn(sessionData.currentTurn || 0);
        }
      });
      
      // Player disconnected event handler
      const playerDisconnectedCleanup = socketService.onPlayerDisconnected(({ disconnectedPlayer, message }) => {
        // Show a disconnection message
        setBattleLog(prev => [...prev, {
          message: `${message} WAITING FOR RECONNECTION...`,
          type: 'error'
        }]);
        
        // Set opponent as disconnected
        setOpponentDisconnected(true);
        
        // Set a timeout - if they don't reconnect, end the battle
        const disconnectionTimeout = setTimeout(() => {
          if (opponentDisconnected && battleStarted && !battleEnded) {
            // End the battle - this player wins by forfeit
            endBattle(isHost ? 'host' : 'guest', 'forfeit');
            
            setBattleLog(prev => [...prev, {
              message: `${disconnectedPlayer === 'host' ? opponentName : playerName} FAILED TO RECONNECT. YOU WIN BY FORFEIT!`,
              type: 'success'
            }]);
          }
        }, 30000); // 30 seconds timeout
        
        // Cleanup timeout on component unmount
        return () => clearTimeout(disconnectionTimeout);
      });
      
      // Set up listener for disconnection
      socketService.getSocket().on('disconnect', handleDisconnect);
      socketService.getSocket().on('reconnect', handleReconnect);
      
      // Clean up event listeners
      return () => {
        playerJoinedCleanup();
        sessionUpdatedCleanup();
        battleUpdatedCleanup();
        playerDisconnectedCleanup();
        socketService.getSocket().off('disconnect', handleDisconnect);
        socketService.getSocket().off('reconnect', handleReconnect);
      };
    }
  }, [sessionId, isHost, battleStarted, battleEnded, opponentDisconnected]);
  
  // Check for battle actions
  useEffect(() => {
    if (battleStarted && !battleEnded && selectedMove && opponentSelectedMove) {
      executeBattleTurn();
    }
  }, [selectedMove, opponentSelectedMove]);
  
  // Check if battle should start when both players are ready
  useEffect(() => {
    if ((mode === 'host' || mode === 'join') && playerReady && opponentReady && !battleStarted && isHost) {
      startBattle();
    }
  }, [playerReady, opponentReady, isHost]);

  // Keyboard navigation for pokemon selection
  useEffect(() => {
    if ((mode === 'host' || mode === 'join') && !battleStarted && availablePokemon.length > 0) {
      const handleKeyDown = (e) => {
        switch (e.key) {
          case 'ArrowUp':
            setSelectedPokemonIndex(prev => Math.max(0, prev - 3));
            break;
          case 'ArrowDown':
            setSelectedPokemonIndex(prev => Math.min(availablePokemon.length - 1, prev + 3));
            break;
          case 'ArrowLeft':
            setSelectedPokemonIndex(prev => Math.max(0, prev - 1));
            break;
          case 'ArrowRight':
            setSelectedPokemonIndex(prev => Math.min(availablePokemon.length - 1, prev + 1));
            break;
          case 'Enter':
            if (availablePokemon[selectedPokemonIndex]) {
              addPokemonToTeam(availablePokemon[selectedPokemonIndex]);
            }
            break;
          default:
            break;
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [mode, battleStarted, availablePokemon, selectedPokemonIndex]);
  
  // Create a new multiplayer session
  const createMultiplayerSession = async () => {
    try {
      setLoading(true);
      
      const response = await socketService.createMultiplayerSession({ name: playerName });
      
      // Set session data
      setSessionId(response.sessionId);
      
      // Generate session URL and QR code
      const baseUrl = window.location.origin;
      const joinUrl = `${baseUrl}/multiplayer?join=${response.sessionId}`;
      setSessionUrl(joinUrl);
      
      setIsHost(true);
      setMode('host');
      
      // Save session info for potential reconnection
      localStorage.setItem('pokemon-last-session', JSON.stringify({
        sessionId: response.sessionId,
        isHost: true,
        playerName
      }));
      
    } catch (error) {
      console.error('Error creating multiplayer session:', error);
      setErrorMessage('FAILED TO CREATE GAME SESSION');
    } finally {
      setLoading(false);
    }
  };
  
  // Join an existing session
  const joinSession = async (id) => {
    try {
      setLoading(true);
      
      // Join the session
      const response = await socketService.joinMultiplayerSession(id, playerName);
      
      // Set session data
      setSessionId(response.sessionId);
      setOpponentName(response.sessionData.host.name);
      setOpponentTeam(response.sessionData.host.team);
      setOpponentReady(response.sessionData.host.ready);
      setIsHost(false);
      setMode('join');
      
      // Save session info for potential reconnection
      localStorage.setItem('pokemon-last-session', JSON.stringify({
        sessionId: response.sessionId,
        isHost: false,
        playerName
      }));
      
    } catch (error) {
      console.error('Error joining session:', error);
      setErrorMessage('FAILED TO JOIN GAME SESSION');
    } finally {
      setLoading(false);
    }
  };
  
  // Attempt to reconnect to previous session
  const attemptReconnection = async () => {
    try {
      const savedSession = JSON.parse(localStorage.getItem('pokemon-last-session'));
      
      if (!savedSession) {
        setErrorMessage('NO PREVIOUS SESSION FOUND');
        return;
      }
      
      setLoading(true);
      setPlayerName(savedSession.playerName);
      
      if (savedSession.isHost) {
        await createMultiplayerSession();
      } else {
        await joinSession(savedSession.sessionId);
      }
      
      // Success message
      setBattleLog([{
        message: "SUCCESSFULLY RECONNECTED TO PREVIOUS SESSION!",
        type: "success"
      }]);
      
    } catch (error) {
      console.error('Error reconnecting to session:', error);
      setErrorMessage('FAILED TO RECONNECT TO PREVIOUS SESSION');
    } finally {
      setLoading(false);
    }
  };
  
  // Reset session
  const resetSession = () => {
    setMode('welcome');
    setSessionId('');
    setSessionUrl('');
    setLinkCopied(false);
    setPlayerTeam([]);
    setOpponentTeam([]);
    setOpponentName('');
    setBattleStarted(false);
    setBattleEnded(false);
    setBattleWinner(null);
    setBattleLog([]);
    setPlayerHP([]);
    setOpponentHP([]);
    setActivePlayerPokemon(0);
    setActiveOpponentPokemon(0);
    setPlayerReady(false);
    setOpponentReady(false);
    setSelectedMove(null);
    setOpponentSelectedMove(null);
    setTurnInProgress(false);
    setIsHost(false);
    setErrorMessage(null);
    setIsReconnecting(false);
    setReconnectionAttempts(0);
    setOpponentDisconnected(false);
    setCurrentTurn(0);
    setBattleAnimation(null);
    
    // Clear the last session info
    localStorage.removeItem('pokemon-last-session');
  };
  
  // Load Pokemon for selection
  const loadPokemon = async () => {
    try {
      setLoading(true);
      
      // Calculate offset
      const offset = (currentPage - 1) * 12;
      
      // Get pokemon list
      let response;
      if (searchTerm) {
        // Filter existing pokemon
        const filteredPokemon = availablePokemon.filter(p => 
          p.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
        
        if (filteredPokemon.length < 12) {
          // Get more pokemon if needed
          response = await getPokemonList(12, offset);
          
          // Filter new pokemon and combine
          const filteredNewPokemon = response.results.filter(p => 
            p.name.toLowerCase().includes(searchTerm.toLowerCase())
          );
          
          setAvailablePokemon([...filteredPokemon, ...filteredNewPokemon]);
        } else {
          setAvailablePokemon(filteredPokemon);
        }
      } else {
        // Get regular page
        response = await getPokemonList(12, offset);
        setAvailablePokemon(response.results);
      }
      
    } catch (error) {
      console.error('Error loading Pokemon:', error);
      setErrorMessage('FAILED TO LOAD POKEMON DATA');
    } finally {
      setLoading(false);
    }
  };
  
  // Add Pokemon to team
  const addPokemonToTeam = async (pokemon) => {
    // Check if team is full
    if (playerTeam.length >= 6) return;
    
    // Check if Pokemon is already in team
    if (playerTeam.some(p => p.id === pokemon.id)) return;
    
    // Add Pokemon to team
    const updatedTeam = [...playerTeam, pokemon];
    setPlayerTeam(updatedTeam);
    
    // Update session
    if (sessionId) {
      socketService.updatePlayerData(sessionId, isHost, { team: updatedTeam });
    }
  };
  
  // Remove Pokemon from team
  const removePokemonFromTeam = async (pokemonId) => {
    // Remove Pokemon from team
    const updatedTeam = playerTeam.filter(p => p.id !== pokemonId);
    setPlayerTeam(updatedTeam);
    
    // Update session
    if (sessionId) {
      socketService.updatePlayerData(sessionId, isHost, { team: updatedTeam });
    }
  };
  
  // Mark player as ready
  const markAsReady = async () => {
    // Check if team has at least one Pokemon
    if (playerTeam.length === 0) {
      setErrorMessage('YOU NEED TO ADD POKEMON TO YOUR TEAM');
      return;
    }
    
    // Initialize HP for each Pokemon
    const initialHP = playerTeam.map(pokemon => {
      const hp = pokemon.stats.find(stat => stat.name === 'hp')?.base_value || 100;
      return hp;
    });
    
    setPlayerHP(initialHP);
    setPlayerReady(true);
    
    // Update session
    if (sessionId) {
      socketService.updatePlayerData(sessionId, isHost, { 
        ready: true,
        hp: initialHP
      });
    }
  };
  
  // Handle player is no longer ready
  const cancelReady = async () => {
    setPlayerReady(false);
    
    // Update session
    if (sessionId) {
      socketService.updatePlayerData(sessionId, isHost, { 
        ready: false
      });
    }
  };
  
  // Start battle
  const startBattle = async () => {
    if (!playerReady || !opponentReady) return;
    
    setBattleStarted(true);
    
    // Create initial battle log
    const battleLog = [{
      message: 'THE MULTIPLAYER BATTLE HAS BEGUN!',
      type: 'info'
    }, {
      message: `${playerName} VS ${opponentName}!`,
      type: 'info'
    }, {
      message: `TURN 1: CHOOSE YOUR MOVE!`,
      type: 'info'
    }];
    
    setBattleLog(battleLog);
    setCurrentTurn(1);
    
    // Play battle start sound
    playSound(battleStartSound);
    
    // Update session
    if (sessionId && isHost) {
      socketService.updateBattleData(sessionId, {
        battleStarted: true,
        battleLog: battleLog,
        currentTurn: 1
      });
    }
  };
  
  // Select a move
  const selectMove = async (move) => {
    if (!battleStarted || battleEnded || turnInProgress || selectedMove) return;
    
    // Play attack selection sound
    playSound(attackSound);
    
    setSelectedMove(move);
    
    // Add to battle log
    setBattleLog(prev => [...prev, {
      message: `${playerName} SELECTED ${move.name.toUpperCase()}!`,
      isPrivate: true // Only show to the player who made the selection
    }]);
    
    // Update session
    if (sessionId) {
      socketService.updatePlayerData(sessionId, isHost, { selectedMove: move.name });
    }
  };
  
  // Execute battle turn
  const executeBattleTurn = async () => {
    if (!battleStarted || battleEnded || !selectedMove || !opponentSelectedMove) return;
    
    setTurnInProgress(true);
    setBattleAnimation("prepare"); // Start preparation animation
    
    try {
      // Only the host executes the battle logic to ensure consistency
      if (isHost) {
        // Get current active Pokemon
        const currentPlayerPokemon = playerTeam[activePlayerPokemon];
        const currentOpponentPokemon = opponentTeam[activeOpponentPokemon];
        
        // Wait a moment for dramatic effect
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // Update battle log with moves chosen
        const updatedBattleLog = [...battleLog.filter(entry => !entry.isPrivate), {
          message: `TURN ${currentTurn}: ${playerName} CHOSE ${selectedMove.name.toUpperCase()}, ${opponentName} CHOSE ${opponentSelectedMove.toUpperCase()}!`,
          type: 'info'
        }];
        
        // Execute turn
        const turnResult = await executeTurn(
          currentPlayerPokemon,
          currentOpponentPokemon,
          selectedMove.name,
          opponentSelectedMove,
          getDifficultyAdjusters()
        );
        
        // Add turn results to battle log
        updatedBattleLog.push(...turnResult.battleLog);
        
        // Update HP
        let newPlayerHP = [...playerHP];
        let newOpponentHP = [...opponentHP];
        
        // Set battle animation state
        setBattleAnimation("attack");
        
        // Wait a moment for attack animation
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // Play hit sound
        playSound(hitSound);
        
        // Deal damage animation and updates
        newPlayerHP[activePlayerPokemon] = Math.max(0, playerHP[activePlayerPokemon] - turnResult.defenderDamage);
        newOpponentHP[activeOpponentPokemon] = Math.max(0, opponentHP[activeOpponentPokemon] - turnResult.attackerDamage);
        
        // Check if Pokemon fainted
        let newActivePlayerPokemon = activePlayerPokemon;
        let newActiveOpponentPokemon = activeOpponentPokemon;
        
        // Pokemon fainting checks
        if (newPlayerHP[activePlayerPokemon] <= 0) {
          // Play fainting sound
          playSound(faintSound);
          
          // Find next available Pokemon
          const nextPokemon = playerTeam.findIndex((_, index) => 
            index > activePlayerPokemon && newPlayerHP[index] > 0
          );
          
          if (nextPokemon !== -1) {
            newActivePlayerPokemon = nextPokemon;
            updatedBattleLog.push({
              message: `${playerName} SENDS OUT ${playerTeam[nextPokemon].name.toUpperCase()}!`,
              type: 'info'
            });
          }
        }
        
        if (newOpponentHP[activeOpponentPokemon] <= 0) {
          // Play fainting sound
          playSound(faintSound);
          
          // Find next available Pokemon
          const nextPokemon = opponentTeam.findIndex((_, index) => 
            index > activeOpponentPokemon && newOpponentHP[index] > 0
          );
          
          if (nextPokemon !== -1) {
            newActiveOpponentPokemon = nextPokemon;
            updatedBattleLog.push({
              message: `${opponentName} SENDS OUT ${opponentTeam[nextPokemon].name.toUpperCase()}!`,
              type: 'info'
            });
          }
        }
        
        // Check if battle ended
        const playerDefeated = !newPlayerHP.some(hp => hp > 0);
        const opponentDefeated = !newOpponentHP.some(hp => hp > 0);
        
        let battleWinner = null;
        
        if (playerDefeated || opponentDefeated) {
          // Determine winner
          if (playerDefeated && opponentDefeated) {
            battleWinner = 'draw';
            updatedBattleLog.push({
              message: 'THE BATTLE ENDED IN A DRAW!',
              type: 'info'
            });
          } else if (playerDefeated) {
            battleWinner = 'guest';
            updatedBattleLog.push({
              message: `${opponentName} WON THE BATTLE!`,
              type: 'error'
            });
          } else {
            battleWinner = 'host';
            updatedBattleLog.push({
              message: 'YOU WON THE BATTLE!',
              type: 'success'
            });
          }
          
          // Update session with battle results
          socketService.updateBattleData(sessionId, {
            battleEnded: true,
            battleWinner: battleWinner,
            battleLog: updatedBattleLog
          });
          
          // Save battle record
          const battleRecord = {
            playerTeam: playerTeam.map(pokemon => ({
              id: pokemon.id,
              name: pokemon.name,
              level: 50
            })),
            opponentTeam: opponentTeam.map(pokemon => ({
              id: pokemon.id,
              name: pokemon.name,
              level: 50
            })),
            result: battleWinner === 'host' ? 'win' : battleWinner === 'guest' ? 'loss' : 'draw',
            type: 'multiplayer',
            opponentName: opponentName,
            date: new Date().toISOString()
          };
          
          addBattleRecord(battleRecord);
          
          // Update local state
          setBattleEnded(true);
          setBattleWinner(battleWinner);
          setBattleLog(updatedBattleLog);
          setPlayerHP(newPlayerHP);
          setOpponentHP(newOpponentHP);
          setActivePlayerPokemon(newActivePlayerPokemon);
          setActiveOpponentPokemon(newActiveOpponentPokemon);
          
          // Clear last session since battle completed normally
          localStorage.removeItem('pokemon-last-session');
        } else {
          // Prepare for next turn
          const nextTurn = currentTurn + 1;
          
          // Add next turn prompt
          updatedBattleLog.push({
            message: `TURN ${nextTurn}: CHOOSE YOUR MOVE!`,
            type: 'info'
          });
          
          // Update session for next turn
          socketService.updateBattleData(sessionId, {
            battleLog: updatedBattleLog,
            currentTurn: nextTurn
          });
          
          socketService.updatePlayerData(sessionId, isHost, {
            hp: newPlayerHP,
            activePokemon: newActivePlayerPokemon,
            selectedMove: null
          });
          
          // Update local state
          setBattleLog(updatedBattleLog);
          setPlayerHP(newPlayerHP);
          setOpponentHP(newOpponentHP);
          setActivePlayerPokemon(newActivePlayerPokemon);
          setActiveOpponentPokemon(newActiveOpponentPokemon);
          setCurrentTurn(nextTurn);
        }
      }
      // Guest just waits for updates from the host
      
    } catch (error) {
      console.error('Error executing turn:', error);
      setErrorMessage('BATTLE ERROR OCCURRED');
      
      // Add error to battle log
      setBattleLog(prev => [...prev, {
        message: 'A BATTLE ERROR OCCURRED! TRYING TO CONTINUE...',
        type: 'error'
      }]);
    } finally {
      // Clear animation state
      setBattleAnimation(null);
      setTurnInProgress(false);
      setSelectedMove(null);
      setOpponentSelectedMove(null);
    }
  };
  
  // Handle fleeing from battle
  const handleFleeBattle = (isClosing = false) => {
    if (!battleStarted || battleEnded) return;
    
    // Play flee sound
    playSound(fleeSound);
    
    // Add to battle log
    const updatedBattleLog = [...battleLog, {
      message: `${playerName} FLED FROM THE BATTLE!`,
      type: 'error'
    }];
    
    // Only the host updates the session, unless component is being unmounted
    if (isHost || isClosing) {
      socketService.updateBattleData(sessionId, {
        battleEnded: true,
        battleWinner: 'flee',
        battleLog: updatedBattleLog
      });
    }
    
    // Save battle record
    const battleRecord = {
      playerTeam: playerTeam.map(pokemon => ({
        id: pokemon.id,
        name: pokemon.name,
        level: 50
      })),
      opponentTeam: opponentTeam.map(pokemon => ({
        id: pokemon.id,
        name: pokemon.name,
        level: 50
      })),
      result: 'loss', // Fleeing counts as a loss
      type: 'multiplayer',
      opponentName: opponentName,
      date: new Date().toISOString()
    };
    
    addBattleRecord(battleRecord);
    
    // Update local state
    setBattleEnded(true);
    setBattleWinner('flee');
    setBattleLog(updatedBattleLog);
    
    // Clear last session since battle is over (by fleeing)
    localStorage.removeItem('pokemon-last-session');
    
    // If component is being unmounted, don't try to reset (to avoid errors)
    if (!isClosing) {
      // After a short delay, reset the session
      setTimeout(() => {
        resetSession();
      }, 3000);
    }
  };
  
  // End battle with custom logic
  const endBattle = (winner, reason = 'normal') => {
    if (battleEnded) return;
    
    let winMessage = '';
    
    switch (reason) {
      case 'forfeit':
        winMessage = `${winner === (isHost ? 'host' : 'guest') ? 'YOU' : opponentName} WON BY FORFEIT!`;
        break;
      case 'flee':
        winMessage = `${winner === (isHost ? 'host' : 'guest') ? opponentName : 'YOU'} FLED THE BATTLE!`;
        break;
      default:
        winMessage = winner === (isHost ? 'host' : 'guest') ? 'YOU WON THE BATTLE!' : `${opponentName} WON THE BATTLE!`;
    }
    
    const updatedBattleLog = [...battleLog, {
      message: winMessage,
      type: winner === (isHost ? 'host' : 'guest') ? 'success' : 'error'
    }];
    
    // Update session
    if (isHost) {
      socketService.updateBattleData(sessionId, {
        battleEnded: true,
        battleWinner: winner,
        battleLog: updatedBattleLog
      });
    }
    
    // Save battle record
    const battleRecord = {
      playerTeam: playerTeam.map(pokemon => ({
        id: pokemon.id,
        name: pokemon.name,
        level: 50
      })),
      opponentTeam: opponentTeam.map(pokemon => ({
        id: pokemon.id,
        name: pokemon.name,
        level: 50
      })),
      result: winner === (isHost ? 'host' : 'guest') ? 'win' : 'loss',
      type: 'multiplayer',
      opponentName: opponentName,
      date: new Date().toISOString(),
      reason: reason
    };
    
    addBattleRecord(battleRecord);
    
    // Update local state
    setBattleEnded(true);
    setBattleWinner(winner);
    setBattleLog(updatedBattleLog);
    
    // Clear last session since battle is over
    localStorage.removeItem('pokemon-last-session');
    
    // Play appropriate sound
    if (winner === (isHost ? 'host' : 'guest')) {
      playSound(victorySound);
    } else {
      playSound(faintSound);
    }
  };
  
  // Parse URL for join code
  useEffect(() => {
    const parseJoinCode = () => {
      const urlParams = new URLSearchParams(window.location.search);
      const joinCode = urlParams.get('join');
      
      if (joinCode) {
        // Auto-fill the join code
        setSessionId(joinCode);
      } else {
        // Check for saved session
        const savedSession = localStorage.getItem('pokemon-last-session');
        if (savedSession) {
          try {
            const session = JSON.parse(savedSession);
            // Show a prompt to reconnect
            setErrorMessage("PREVIOUS SESSION DETECTED. WOULD YOU LIKE TO RECONNECT?");
          } catch (e) {
            // Invalid saved session, ignore
            localStorage.removeItem('pokemon-last-session');
          }
        }
      }
    };
    
    parseJoinCode();
  }, []);
  
  // Copy link to clipboard
  const copyLinkToClipboard = () => {
    navigator.clipboard.writeText(sessionUrl)
      .then(() => {
        setLinkCopied(true);
        setTimeout(() => setLinkCopied(false), 3000);
      })
      .catch(err => {
        console.error('Failed to copy link: ', err);
        setErrorMessage('FAILED TO COPY LINK');
      });
  };
  
  // Calculate HP percentage
  const calculateHPPercentage = (current, max) => {
    if (!max) return 0;
    const percentage = (current / max) * 100;
    return Math.max(0, Math.min(100, percentage));
  };
  
  // Error banner display
  const ErrorBanner = ({ message, onClose, allowReconnect = false }) => (
    <div className="fixed top-4 right-4 z-50 retro-dialog bg-retro-darkest-red p-2">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <AlertTriangle size={14} />
          <span className="text-xs">{message}</span>
          <button 
            onClick={onClose}
            className="ml-2 text-retro-light-green hover:text-retro-white"
          >
            ×
          </button>
        </div>
        
        {allowReconnect && (
          <button
            onClick={() => {
              onClose();
              attemptReconnection();
            }}
            className="pixel-btn btn-green text-xs py-1"
          >
            RECONNECT
          </button>
        )}
      </div>
    </div>
  );
  
  // Reconnection status display
  const ReconnectionStatus = () => (
    <div className="fixed bottom-16 left-4 z-50 retro-dialog bg-retro-darkest-blue p-2 flex items-center gap-2">
      <Loader size={14} className="animate-spin text-retro-light-blue" />
      <span className="text-xs">RECONNECTING... ATTEMPT {reconnectionAttempts + 1}/5</span>
    </div>
  );
  
  // Render welcome screen
  if (mode === 'welcome') {
    const canReconnect = localStorage.getItem('pokemon-last-session') !== null;
    
    return (
      <motion.div 
        className="max-w-md mx-auto"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <h1 className="text-lg retro-text mb-4 text-center">MULTIPLAYER BATTLE</h1>
        
        <div className="retro-dialog">
          <div className="p-4">
            <div className="flex justify-center mb-4">
              <Users size={32} className="text-retro-light-blue" />
            </div>
            
            <p className="text-center text-xs mb-6">
              CHALLENGE YOUR FRIENDS TO A POKEMON BATTLE! CREATE A ROOM OR JOIN ONE.
            </p>
            
            <div className="mb-4">
              <label className="block text-xs mb-1">ENTER YOUR NAME:</label>
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="TRAINER NAME"
                className="w-full"
              />
            </div>
            
            {sessionId && (
              <div className="mb-4">
                <label className="block text-xs mb-1">JOIN CODE:</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={sessionId}
                    onChange={(e) => setSessionId(e.target.value)}
                    placeholder="ENTER JOIN CODE"
                    className="flex-1"
                  />
                  <motion.button
                    onClick={() => {
                      if (playerName && sessionId) {
                        joinSession(sessionId);
                      } else if (!playerName) {
                        setErrorMessage("PLEASE ENTER YOUR NAME");
                      }
                    }}
                    disabled={!sessionId || !playerName || loading}
                    className={`pixel-btn ${
                      !sessionId || !playerName || loading
                        ? 'bg-retro-dark-blue cursor-not-allowed'
                        : 'btn-green'
                    } text-xs py-1 px-2`}
                    whileHover={{ scale: (!sessionId || !playerName || loading) ? 1 : 1.05 }}
                    whileTap={{ scale: (!sessionId || !playerName || loading) ? 1 : 0.95 }}
                  >
                    JOIN
                  </motion.button>
                </div>
              </div>
            )}
            
            <div className="grid grid-cols-2 gap-2 mt-6">
              <motion.button
                onClick={() => {
                  if (playerName) {
                    createMultiplayerSession();
                  } else {
                    setErrorMessage("PLEASE ENTER YOUR NAME");
                  }
                }}
                disabled={!playerName || loading}
                className={`pixel-btn ${
                  !playerName || loading
                    ? 'bg-retro-dark-blue cursor-not-allowed'
                    : 'btn-blue'
                } text-xs flex flex-col items-center justify-center p-2`}
                whileHover={{ scale: (!playerName || loading) ? 1 : 1.05 }}
                whileTap={{ scale: (!playerName || loading) ? 1 : 0.95 }}
              >
                <QrCode size={16} className="mb-1" />
                <span>CREATE ROOM</span>
              </motion.button>
              
              <motion.button
                onClick={() => {
                  if (!playerName) {
                    setErrorMessage("PLEASE ENTER YOUR NAME");
                    return;
                  }
                  
                  if (sessionId) {
                    joinSession(sessionId);
                  } else {
                    const joinId = prompt('ENTER ROOM CODE:');
                    if (joinId) {
                      setSessionId(joinId);
                      joinSession(joinId);
                    }
                  }
                }}
                disabled={!playerName || loading}
                className={`pixel-btn ${
                  !playerName || loading
                    ? 'bg-retro-dark-blue cursor-not-allowed'
                    : 'btn-green'
                } text-xs flex flex-col items-center justify-center p-2`}
                whileHover={{ scale: (!playerName || loading) ? 1 : 1.05 }}
                whileTap={{ scale: (!playerName || loading) ? 1 : 0.95 }}
              >
                <Link size={16} className="mb-1" />
                <span>JOIN ROOM</span>
              </motion.button>
            </div>
            
            {canReconnect && (
              <div className="mt-4 text-center">
                <motion.button
                  onClick={attemptReconnection}
                  className="pixel-btn btn-yellow text-xs"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <RefreshCw size={14} />
                  <span>RECONNECT TO PREVIOUS BATTLE</span>
                </motion.button>
              </div>
            )}
          </div>
          
          <div className="text-box text-xs m-2">
            <p>BOTH PLAYERS NEED TO BE ON</p>
            <p>THE SAME NETWORK</p>
          </div>
        </div>
        
        {/* Sound toggle button */}
        <div className="fixed bottom-4 left-4 z-10">
          <motion.button
            onClick={toggleSound}
            className="w-10 h-10 bg-retro-darkest-blue flex items-center justify-center rounded-full shadow-lg"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            title={soundEnabled ? "Disable sound" : "Enable sound"}
          >
            {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </motion.button>
        </div>
        
        {/* Connection status indicator */}
        <ConnectionStatus />
        
        {/* Error message banner */}
        {errorMessage && (
          <ErrorBanner 
            message={errorMessage} 
            onClose={() => setErrorMessage(null)}
            allowReconnect={errorMessage.includes('PREVIOUS SESSION')}
          />
        )}
        
        {/* Reconnecting indicator */}
        {isReconnecting && <ReconnectionStatus />}
      </motion.div>
    );
  }
  
  // Render host screen
  if (mode === 'host' && !battleStarted) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <h1 className="text-lg retro-text mb-4">MULTIPLAYER - HOST</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Session Info */}
          <div className="retro-dialog">
            <div className="pixel-card-header">BATTLE ROOM</div>
            
            <div className="p-4">
              <div className="mb-4">
                <p className="text-xs mb-1">ROOM CODE:</p>
                <div className="flex items-center gap-2">
                  <div className="bg-retro-dark-blue px-2 py-1 text-retro-light-green font-mono flex-1">
                    {sessionId}
                  </div>
                  <motion.button
                    onClick={copyLinkToClipboard}
                    className="pixel-btn btn-blue text-xs py-1 px-2"
                    title="Copy Link"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {linkCopied ? <Check size={14} /> : <Copy size={14} />}
                  </motion.button>
                </div>
              </div>
              
              <div className="flex justify-center mb-6">
                <QRCodeGenerator value={sessionUrl} />
              </div>
              
              <div className="retro-dialog p-2 mb-4">
                <div className="flex justify-between items-center mb-2">
                  <div>
                    <p className="text-xs">{playerName} (YOU)</p>
                    <p className="text-xs text-retro-gray">{playerTeam.length}/6 POKEMON</p>
                  </div>
                  
                  <div className={`px-2 py-1 text-xs ${
                    playerReady ? 'bg-retro-green text-retro-black' : 'bg-retro-dark-blue text-retro-light-green'
                  }`}>
                    {playerReady ? 'READY' : 'NOT READY'}
                  </div>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-xs">{opponentName || 'WAITING FOR OPPONENT'}</p>
                    <p className="text-xs text-retro-gray">{opponentTeam.length}/6 POKEMON</p>
                  </div>
                  
                  {opponentName && (
                    <div className={`px-2 py-1 text-xs ${
                      opponentReady ? 'bg-retro-green text-retro-black' : 'bg-retro-dark-blue text-retro-light-green'
                    }`}>
                      {opponentReady ? 'READY' : 'NOT READY'}
                    </div>
                  )}
                </div>
              </div>
              
              <div className="text-center">
                {playerReady ? (
                  <motion.button
                    onClick={cancelReady}
                    className="pixel-btn btn-red text-xs"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <X size={14} />
                    <span>CANCEL READY</span>
                  </motion.button>
                ) : (
                  <motion.button
                    onClick={markAsReady}
                    disabled={playerTeam.length === 0}
                    className={`pixel-btn ${
                      playerTeam.length === 0
                        ? 'bg-retro-dark-blue cursor-not-allowed'
                        : 'btn-green'
                    } text-xs`}
                    whileHover={{ scale: playerTeam.length === 0 ? 1 : 1.05 }}
                    whileTap={{ scale: playerTeam.length === 0 ? 1 : 0.95 }}
                  >
                    <Check size={14} />
                    <span>READY TO BATTLE</span>
                  </motion.button>
                )}
              </div>
            </div>
          </div>
          
          {/* Team Builder */}
          <div className="retro-dialog">
            <div className="pixel-card-header flex justify-between items-center">
              <h2 className="text-xs">BUILD YOUR TEAM</h2>
              <span className="text-xs">{playerTeam.length}/6</span>
            </div>
            
            <div className="p-4">
              {/* Search */}
              <div className="mb-4">
                <input
                  type="text"
                  placeholder="SEARCH POKEMON..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full"
                  disabled={playerReady}
                />
              </div>
              
              {/* Selected Team */}
              {playerTeam.length > 0 && (
                <div className="mb-4">
                  <h3 className="text-xs mb-1">YOUR TEAM:</h3>
                  <div className="retro-grid gap-1">
                    {playerTeam.map(pokemon => (
                      <div key={pokemon.id} className="retro-dialog p-1 flex items-center gap-1">
                        <img
                          src={pokemon.sprites.front_default}
                          alt={pokemon.name}
                          className="w-8 h-8 bg-gb-lightest"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs uppercase truncate">{pokemon.name}</p>
                        </div>
                        <button
                          onClick={() => removePokemonFromTeam(pokemon.id)}
                          disabled={playerReady}
                          className={`text-retro-dark-red hover:text-retro-red ${playerReady ? 'cursor-not-allowed' : ''}`}
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Available Pokemon */}
              <div>
                <h3 className="text-xs mb-1">AVAILABLE POKEMON:</h3>
                {loading ? (
                  <div className="retro-grid animate-pulse">
                    {[...Array(6)].map((_, i) => (
                      <div key={i} className="bg-retro-dark-blue h-12"></div>
                    ))}
                  </div>
                ) : (
                  <div className="retro-grid gap-1 max-h-80 overflow-y-auto">
                    {availablePokemon.map((pokemon, index) => (
                      <button
                        key={pokemon.id}
                        onClick={() => addPokemonToTeam(pokemon)}
                        disabled={playerReady || playerTeam.length >= 6 || playerTeam.some(p => p.id === pokemon.id)}
                        onMouseEnter={() => setSelectedPokemonIndex(index)}
                        className={`retro-dialog p-1 flex items-center gap-1 text-left ${
                          playerReady || playerTeam.length >= 6 || playerTeam.some(p => p.id === pokemon.id)
                            ? 'opacity-50 cursor-not-allowed'
                            : 'hover:bg-retro-dark-blue'
                        } ${index === selectedPokemonIndex ? 'ring-1 ring-retro-yellow' : ''}`}
                      >
                        <img
                          src={pokemon.sprites.front_default}
                          alt={pokemon.name}
                          className="w-8 h-8 bg-gb-lightest"
                        />
                        <div>
                          <p className="text-xs uppercase truncate">{pokemon.name}</p>
                          <div className="flex gap-1 mt-1">
                            {pokemon.types.map(type => (
                              <TypeBadge key={type.name} type={type.name} />
                            ))}
                          </div>
                        </div>
                        {index === selectedPokemonIndex && !playerReady && !(playerTeam.length >= 6 || playerTeam.some(p => p.id === pokemon.id)) && (
                          <span className="ml-auto">►</span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
                
                {/* Pagination */}
                <div className="flex justify-center mt-2">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1 || playerReady}
                    className={`w-8 h-8 flex items-center justify-center ${
                      currentPage === 1 || playerReady
                        ? 'bg-retro-dark-blue text-retro-gray cursor-not-allowed'
                        : 'bg-retro-dark-blue text-retro-light-green hover:bg-retro-blue'
                    }`}
                  >
                    &lt;
                  </button>
                  
                  <span className="w-8 h-8 flex items-center justify-center text-xs">
                    {currentPage}
                  </span>
                  
                  <button
                    onClick={() => setCurrentPage(p => p + 1)}
                    disabled={playerReady}
                    className={`w-8 h-8 flex items-center justify-center ${
                      playerReady
                        ? 'bg-retro-dark-blue text-retro-gray cursor-not-allowed'
                        : 'bg-retro-dark-blue text-retro-light-green hover:bg-retro-blue'
                    }`}
                  >
                    &gt;
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Back to welcome screen button */}
        <div className="mt-4 text-center">
          <motion.button
            onClick={resetSession}
            className="pixel-btn btn-red text-xs"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <X size={14} />
            <span>CANCEL ROOM</span>
          </motion.button>
        </div>
        
        {/* Sound toggle button */}
        <div className="fixed bottom-4 left-4 z-10">
          <motion.button
            onClick={toggleSound}
            className="w-10 h-10 bg-retro-darkest-blue flex items-center justify-center rounded-full shadow-lg"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            title={soundEnabled ? "Disable sound" : "Enable sound"}
          >
            {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </motion.button>
        </div>
        
        {/* Connection status indicator */}
        <ConnectionStatus />
        
        {/* Error message banner */}
        {errorMessage && (
          <ErrorBanner 
            message={errorMessage} 
            onClose={() => setErrorMessage(null)} 
          />
        )}
        
        {/* Reconnecting indicator */}
        {isReconnecting && <ReconnectionStatus />}
      </motion.div>
    );
  }
  
  // Render join screen
  if (mode === 'join' && !battleStarted) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <h1 className="text-lg retro-text mb-4">MULTIPLAYER - JOIN</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Session Info */}
          <div className="retro-dialog">
            <div className="pixel-card-header">BATTLE ROOM</div>
            
            <div className="p-4">
              <div className="mb-6">
                <p className="text-xs mb-1">ROOM CODE:</p>
                <div className="bg-retro-dark-blue px-2 py-1 text-retro-light-green font-mono">
                  {sessionId}
                </div>
              </div>
              
              <div className="retro-dialog p-2 mb-4">
                <div className="flex justify-between items-center mb-2">
                  <div>
                    <p className="text-xs">{opponentName || 'HOST'}</p>
                    <p className="text-xs text-retro-gray">{opponentTeam.length}/6 POKEMON</p>
                  </div>
                  
                  <div className={`px-2 py-1 text-xs ${
                    opponentReady ? 'bg-retro-green text-retro-black' : 'bg-retro-dark-blue text-retro-light-green'
                  }`}>
                    {opponentReady ? 'READY' : 'NOT READY'}
                  </div>
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-xs">{playerName} (YOU)</p>
                    <p className="text-xs text-retro-gray">{playerTeam.length}/6 POKEMON</p>
                  </div>
                  
                  <div className={`px-2 py-1 text-xs ${
                    playerReady ? 'bg-retro-green text-retro-black' : 'bg-retro-dark-blue text-retro-light-green'
                  }`}>
                    {playerReady ? 'READY' : 'NOT READY'}
                  </div>
                </div>
              </div>
              
              <div className="text-center">
                {playerReady ? (
                  <motion.button
                    onClick={cancelReady}
                    className="pixel-btn btn-red text-xs"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <X size={14} />
                    <span>CANCEL READY</span>
                  </motion.button>
                ) : (
                  <motion.button
                    onClick={markAsReady}
                    disabled={playerTeam.length === 0}
                    className={`pixel-btn ${
                      playerTeam.length === 0
                        ? 'bg-retro-dark-blue cursor-not-allowed'
                        : 'btn-green'
                    } text-xs`}
                    whileHover={{ scale: playerTeam.length === 0 ? 1 : 1.05 }}
                    whileTap={{ scale: playerTeam.length === 0 ? 1 : 0.95 }}
                  >
                    <Check size={14} />
                    <span>READY TO BATTLE</span>
                  </motion.button>
                )}
              </div>
            </div>
          </div>
          
          {/* Team Builder */}
          <div className="retro-dialog">
            <div className="pixel-card-header flex justify-between items-center">
              <h2 className="text-xs">BUILD YOUR TEAM</h2>
              <span className="text-xs">{playerTeam.length}/6</span>
            </div>
            
            <div className="p-4">
              {/* Search */}
              <div className="mb-4">
                <input
                  type="text"
                  placeholder="SEARCH POKEMON..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full"
                  disabled={playerReady}
                />
              </div>
              
              {/* Selected Team */}
              {playerTeam.length > 0 && (
                <div className="mb-4">
                  <h3 className="text-xs mb-1">YOUR TEAM:</h3>
                  <div className="retro-grid gap-1">
                    {playerTeam.map(pokemon => (
                      <div key={pokemon.id} className="retro-dialog p-1 flex items-center gap-1">
                        <img
                          src={pokemon.sprites.front_default}
                          alt={pokemon.name}
                          className="w-8 h-8 bg-gb-lightest"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs uppercase truncate">{pokemon.name}</p>
                        </div>
                        <button
                          onClick={() => removePokemonFromTeam(pokemon.id)}
                          disabled={playerReady}
                          className={`text-retro-dark-red hover:text-retro-red ${playerReady ? 'cursor-not-allowed' : ''}`}
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Available Pokemon */}
              <div>
                <h3 className="text-xs mb-1">AVAILABLE POKEMON:</h3>
                {loading ? (
                  <div className="retro-grid animate-pulse">
                    {[...Array(6)].map((_, i) => (
                      <div key={i} className="bg-retro-dark-blue h-12"></div>
                    ))}
                  </div>
                ) : (
                  <div className="retro-grid gap-1 max-h-80 overflow-y-auto">
                    {availablePokemon.map((pokemon, index) => (
                      <button
                        key={pokemon.id}
                        onClick={() => addPokemonToTeam(pokemon)}
                        disabled={playerReady || playerTeam.length >= 6 || playerTeam.some(p => p.id === pokemon.id)}
                        onMouseEnter={() => setSelectedPokemonIndex(index)}
                        className={`retro-dialog p-1 flex items-center gap-1 text-left ${
                          playerReady || playerTeam.length >= 6 || playerTeam.some(p => p.id === pokemon.id)
                            ? 'opacity-50 cursor-not-allowed'
                            : 'hover:bg-retro-dark-blue'
                        } ${index === selectedPokemonIndex ? 'ring-1 ring-retro-yellow' : ''}`}
                      >
                        <img
                          src={pokemon.sprites.front_default}
                          alt={pokemon.name}
                          className="w-8 h-8 bg-gb-lightest"
                        />
                        <div>
                          <p className="text-xs uppercase truncate">{pokemon.name}</p>
                          <div className="flex gap-1 mt-1">
                            {pokemon.types.map(type => (
                              <TypeBadge key={type.name} type={type.name} />
                            ))}
                          </div>
                        </div>
                        {index === selectedPokemonIndex && !playerReady && !(playerTeam.length >= 6 || playerTeam.some(p => p.id === pokemon.id)) && (
                          <span className="ml-auto">►</span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
                
                {/* Pagination */}
                <div className="flex justify-center mt-2">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1 || playerReady}
                    className={`w-8 h-8 flex items-center justify-center ${
                      currentPage === 1 || playerReady
                        ? 'bg-retro-dark-blue text-retro-gray cursor-not-allowed'
                        : 'bg-retro-dark-blue text-retro-light-green hover:bg-retro-blue'
                    }`}
                  >
                    &lt;
                  </button>
                  
                  <span className="w-8 h-8 flex items-center justify-center text-xs">
                    {currentPage}
                  </span>
                  
                  <button
                    onClick={() => setCurrentPage(p => p + 1)}
                    disabled={playerReady}
                    className={`w-8 h-8 flex items-center justify-center ${
                      playerReady
                        ? 'bg-retro-dark-blue text-retro-gray cursor-not-allowed'
                        : 'bg-retro-dark-blue text-retro-light-green hover:bg-retro-blue'
                    }`}
                  >
                    &gt;
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Leave room button */}
        <div className="mt-4 text-center">
          <motion.button
            onClick={resetSession}
            className="pixel-btn btn-red text-xs"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <X size={14} />
            <span>LEAVE ROOM</span>
          </motion.button>
        </div>
        
        {/* Sound toggle button */}
        <div className="fixed bottom-4 left-4 z-10">
          <motion.button
            onClick={toggleSound}
            className="w-10 h-10 bg-retro-darkest-blue flex items-center justify-center rounded-full shadow-lg"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            title={soundEnabled ? "Disable sound" : "Enable sound"}
          >
            {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </motion.button>
        </div>
        
        {/* Connection status indicator */}
        <ConnectionStatus />
        
        {/* Error message banner */}
        {errorMessage && (
          <ErrorBanner 
            message={errorMessage} 
            onClose={() => setErrorMessage(null)} 
          />
        )}
        
        {/* Reconnecting indicator */}
        {isReconnecting && <ReconnectionStatus />}
      </motion.div>
    );
  }
  
  // Battle screen (both host and join)
  if (battleStarted) {
    // Get current Pokemon
    const currentPlayerPokemon = playerTeam[activePlayerPokemon];
    const currentOpponentPokemon = opponentTeam[activeOpponentPokemon];
    
    // Get HP values
    const currentPlayerMaxHP = currentPlayerPokemon?.stats.find(stat => stat.name === 'hp')?.base_value || 100;
    const currentPlayerCurrentHP = playerHP[activePlayerPokemon] || 0;
    
    const currentOpponentMaxHP = currentOpponentPokemon?.stats.find(stat => stat.name === 'hp')?.base_value || 100;
    const currentOpponentCurrentHP = opponentHP[activeOpponentPokemon] || 0;
    
    // Calculate HP percentages
    const playerHPPercentage = calculateHPPercentage(currentPlayerCurrentHP, currentPlayerMaxHP);
    const opponentHPPercentage = calculateHPPercentage(currentOpponentCurrentHP, currentOpponentMaxHP);
    
    // Determine sprite animation classes based on battle state
    const getPlayerSpriteAnimation = () => {
      if (battleAnimation === "attack") return "battle-attack";
      if (battleAnimation === "prepare") return "battle-prepare";
      return "battle-idle";
    };
    
    const getOpponentSpriteAnimation = () => {
      if (battleAnimation === "attack") return "battle-hit";
      if (battleAnimation === "prepare") return "battle-prepare";
      return "battle-idle";
    };
    
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <h1 className="text-lg retro-text mb-4">MULTIPLAYER BATTLE</h1>
        
        {/* Battle Arena */}
        <div className="retro-dialog mb-4">
          {/* Battle Header */}
          <div className="pixel-card-header flex justify-between items-center">
            <div className="flex items-center gap-2">
              <span className="text-xs">{playerName} VS {opponentName}</span>
              <span className="text-xs text-retro-yellow">TURN {currentTurn}</span>
            </div>
            
            <div className="flex items-center gap-2">
              {opponentDisconnected && (
                <span className="text-xs text-retro-red flex items-center gap-1">
                  <WifiOff size={12} />
                  OPPONENT DISCONNECTED
                </span>
              )}
              
              <motion.button
                onClick={handleFleeBattle}
                disabled={battleEnded}
                className="pixel-btn btn-red text-xs py-1 px-2"
                whileHover={{ scale: battleEnded ? 1 : 1.05 }}
                whileTap={{ scale: battleEnded ? 1 : 0.95 }}
              >
                <DoorOpen size={14} />
                <span>FLEE</span>
              </motion.button>
            </div>
          </div>
          
          {/* Team Status */}
          <div className="grid grid-cols-2 gap-2 p-2 bg-retro-dark-blue">
            {/* Player Team */}
            <div>
              <h3 className="text-xs mb-1">{playerName}</h3>
              <div className="flex gap-1">
                {playerTeam.map((pokemon, index) => (
                  <div 
                    key={pokemon.id} 
                    className={`relative w-8 h-8 ${
                      playerHP[index] <= 0 ? 'opacity-30 grayscale' : 
                      index === activePlayerPokemon ? 'ring-1 ring-retro-yellow' : ''
                    }`}
                  >
                    <img
                      src={pokemon.sprites.front_default}
                      alt={pokemon.name}
                      className="w-full h-full object-contain bg-gb-lightest"
                    />
                  </div>
                ))}
              </div>
            </div>
            
            {/* Opponent Team */}
            <div className="text-right">
              <h3 className="text-xs mb-1">{opponentName}</h3>
              <div className="flex gap-1 justify-end">
                {opponentTeam.map((pokemon, index) => (
                  <div 
                    key={pokemon.id} 
                    className={`relative w-8 h-8 ${
                      opponentHP[index] <= 0 ? 'opacity-30 grayscale' : 
                      index === activeOpponentPokemon ? 'ring-1 ring-retro-red' : ''
                    }`}
                  >
                    <img
                      src={pokemon.sprites.front_default}
                      alt={pokemon.name}
                      className="w-full h-full object-contain bg-gb-lightest"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {/* Battle Field */}
          <div className="battle-arena relative">
            {/* Opponent Pokemon */}
            <div className="absolute top-2 right-4">
              <div className="retro-dialog p-2 mb-2 w-44">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs uppercase">{currentOpponentPokemon?.name}</span>
                  <span className="text-xs">Lv.50</span>
                </div>
                
                <div className="hp-bar">
                  <motion.div
                    className={`hp-bar-fill ${
                      opponentHPPercentage > 50 ? 'high' : opponentHPPercentage > 20 ? 'medium' : 'low'
                    }`}
                    style={{ width: `${opponentHPPercentage}%` }}
                    animate={{ width: `${opponentHPPercentage}%` }}
                    transition={{ type: "spring", stiffness: 300, damping: 25 }}
                  ></motion.div>
                </div>
                
                <div className="flex justify-between text-xs">
                  <span>HP</span>
                  <span>{currentOpponentCurrentHP}/{currentOpponentMaxHP}</span>
                </div>
              </div>
              
              <motion.div 
                id="opponent-pokemon"
                className={getOpponentSpriteAnimation()}
                initial={{ x: 100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ type: "spring", damping: 15 }}
              >
                <img
                  src={currentOpponentPokemon?.sprites.front_default}
                  alt={currentOpponentPokemon?.name}
                  className="w-24 h-24 object-contain"
                />
              </motion.div>
            </div>
            
            {/* Player Pokemon */}
            <div className="absolute bottom-2 left-4">
              <motion.div 
                id="player-pokemon"
                className={getPlayerSpriteAnimation()}
                initial={{ x: -100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ type: "spring", damping: 15 }}
              >
                <img
                  src={currentPlayerPokemon?.sprites.back_default || currentPlayerPokemon?.sprites.front_default}
                  alt={currentPlayerPokemon?.name}
                  className="w-24 h-24 object-contain transform scaleX(-1)"
                />
              </motion.div>
              
              <div className="retro-dialog p-2 mt-2 w-44">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs uppercase">{currentPlayerPokemon?.name}</span>
                  <span className="text-xs">Lv.50</span>
                </div>
                
                <div className="hp-bar">
                  <motion.div
                    className={`hp-bar-fill ${
                      playerHPPercentage > 50 ? 'high' : playerHPPercentage > 20 ? 'medium' : 'low'
                    }`}
                    style={{ width: `${playerHPPercentage}%` }}
                    animate={{ width: `${playerHPPercentage}%` }}
                    transition={{ type: "spring", stiffness: 300, damping: 25 }}
                  ></motion.div>
                </div>
                
                <div className="flex justify-between text-xs">
                  <span>HP</span>
                  <span>{currentPlayerCurrentHP}/{currentPlayerMaxHP}</span>
                </div>
              </div>
            </div>
            
            {/* Battle Effects */}
            {battleAnimation === "attack" && (
              <motion.div 
                className="absolute inset-0 bg-retro-yellow bg-opacity-30"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.7, 0] }}
                transition={{ duration: 0.5 }}
              />
            )}
          </div>
          
          {/* Battle UI */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
            {/* Move Selection */}
            <div className="retro-menu">
              <div className="pixel-card-header">MOVES</div>
              
              {battleEnded ? (
                <div className="p-4 text-center">
                  <motion.p 
                    className="text-lg mb-4"
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  >
                    {battleWinner === (isHost ? 'host' : 'guest') ? (
                      <span className="text-retro-green">VICTORY!</span>
                    ) : battleWinner === 'flee' ? (
                      <span className="text-retro-red">BATTLE ENDED</span>
                    ) : battleWinner === 'draw' ? (
                      <span className="text-retro-yellow">DRAW!</span>
                    ) : (
                      <span className="text-retro-dark-red">DEFEAT!</span>
                    )}
                  </motion.p>
                  
                  <div className="flex justify-center gap-2">
                    <motion.button
                      onClick={resetSession}
                      className="pixel-btn btn-blue text-xs"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <RefreshCw size={14} />
                      <span>NEW BATTLE</span>
                    </motion.button>
                    
                    <motion.button
                      onClick={() => navigate('/history')}
                      className="pixel-btn btn-green text-xs"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Save size={14} />
                      <span>HISTORY</span>
                    </motion.button>
                  </div>
                </div>
              ) : currentPlayerCurrentHP <= 0 ? (
                <div className="p-4 text-center">
                  <motion.p 
                    className="text-red-500 mb-4"
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                  >
                    YOUR POKEMON FAINTED!
                  </motion.p>
                  <p className="text-xs">WAITING FOR BATTLE TO CONTINUE...</p>
                </div>
              ) : turnInProgress || selectedMove ? (
                <div className="p-4 text-center">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                    className="w-8 h-8 border-4 border-retro-light-green border-t-transparent rounded-full mx-auto mb-2"
                  />
                  <p className="text-xs">WAITING FOR OPPONENT...</p>
                </div>
              ) : (
                <div className="retro-grid gap-1 p-1">
                  {currentPlayerPokemon?.moves.slice(0, 4).map((move, index) => (
                    <motion.button
                      key={index}
                      onClick={() => selectMove(move)}
                      disabled={turnInProgress || selectedMove}
                      className={`retro-menu-item ${
                        turnInProgress || selectedMove
                          ? 'opacity-50 cursor-not-allowed'
                          : ''
                      }`}
                      whileHover={{ scale: (turnInProgress || selectedMove) ? 1 : 1.05 }}
                      whileTap={{ scale: (turnInProgress || selectedMove) ? 1 : 0.95 }}
                    >
                      <div className="text-xs uppercase">{move.name.replace('-', ' ')}</div>
                    </motion.button>
                  ))}
                </div>
              )}
            </div>
            
            {/* Battle Log */}
            <div className="retro-menu">
              <div className="pixel-card-header">BATTLE LOG</div>
              
              <div className="battle-log" ref={battleLogRef}>
                <AnimatePresence>
                  {battleLog.length === 0 ? (
                    <motion.p 
                      className="text-retro-gray"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      THE BATTLE IS ABOUT TO BEGIN!
                    </motion.p>
                  ) : (
                    <div className="space-y-1">
                      {battleLog.filter(entry => !entry.isPrivate || (entry.isPrivate && entry.message.includes(playerName))).map((entry, index) => {
                        // Determine text color based on entry type
                        let textColor = 'text-retro-white';
                        if (entry.type === 'success') textColor = 'text-retro-green';
                        if (entry.type === 'error') textColor = 'text-retro-dark-red';
                        if (entry.type === 'info') textColor = 'text-retro-light-blue';
                        
                        if (entry.message) {
                          return (
                            <motion.p 
                              key={index} 
                              className={`battle-log-entry ${textColor}`}
                              initial={{ x: -10, opacity: 0 }}
                              animate={{ x: 0, opacity: 1 }}
                              transition={{ delay: 0.1, duration: 0.2 }}
                            >
                              {entry.message}
                            </motion.p>
                          );
                        }
                        
                        if (entry.attacker && entry.defender) {
                          return (
                            <motion.p 
                              key={index} 
                              className="battle-log-entry"
                              initial={{ x: -10, opacity: 0 }}
                              animate={{ x: 0, opacity: 1 }}
                              transition={{ delay: 0.1, duration: 0.2 }}
                            >
                              <span className="uppercase">{entry.attacker}</span> used{' '}
                              <span className="text-retro-yellow uppercase">{entry.move.replace('-', ' ')}</span> on{' '}
                              <span className="uppercase">{entry.defender}</span>
                              {entry.damage > 0 ? ` for ${entry.damage} damage!` : '.'}
                              {entry.effectiveness && (
                                <span className={entry.effectiveness.includes('super') ? ' text-retro-green' : ' text-retro-dark-red'}>
                                  {' '}{entry.effectiveness}
                                </span>
                              )}
                            </motion.p>
                          );
                        }
                        
                        return null;
                      })}
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
        
        {/* Sound toggle button */}
        <div className="fixed bottom-4 left-4 z-10">
          <motion.button
            onClick={toggleSound}
            className="w-10 h-10 bg-retro-darkest-blue flex items-center justify-center rounded-full shadow-lg"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            title={soundEnabled ? "Disable sound" : "Enable sound"}
          >
            {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </motion.button>
        </div>
        
        {/* Connection status indicator */}
        <ConnectionStatus />
        
        {/* Error message banner */}
        {errorMessage && (
          <ErrorBanner 
            message={errorMessage} 
            onClose={() => setErrorMessage(null)} 
          />
        )}
        
        {/* Reconnecting indicator */}
        {isReconnecting && <ReconnectionStatus />}
        
        {/* Battle Animations CSS */}
        <style jsx>{`
          /* Battle animations */
          .battle-idle {
            animation: battle-idle 2s ease-in-out infinite;
          }
          
          .battle-prepare {
            animation: battle-prepare 0.5s ease-in-out;
          }
          
          .battle-attack {
            animation: battle-attack 0.5s ease-in-out;
          }
          
          .battle-hit {
            animation: battle-hit 0.5s ease-in-out;
          }
          
          @keyframes battle-idle {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-5px); }
          }
          
          @keyframes battle-prepare {
            0% { transform: translateY(0) rotate(0); }
            50% { transform: translateY(-10px) rotate(-5deg); }
            100% { transform: translateY(0) rotate(0); }
          }
          
          @keyframes battle-attack {
            0% { transform: translateX(0); }
            30% { transform: translateX(-20px); }
            60% { transform: translateX(15px); }
            100% { transform: translateX(0); }
          }
          
          @keyframes battle-hit {
            0% { transform: translateX(0); }
            25% { transform: translateX(10px) rotate(5deg); }
            50% { transform: translateX(-8px) rotate(-5deg); }
            75% { transform: translateX(5px) rotate(3deg); }
            100% { transform: translateX(0) rotate(0); }
          }
        `}</style>
      </motion.div>
    );
  }
  
  // Fallback loading screen
  return (
    <div className="flex flex-col items-center justify-center h-64">
      <div className="retro-dialog p-6 text-center">
        <div className="w-8 h-8 border-4 border-retro-light-green border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-xs">LOADING MULTIPLAYER...</p>
      </div>
      
      {/* Connection status indicator */}
      <ConnectionStatus />
    </div>
  );
};

export default Multiplayer;