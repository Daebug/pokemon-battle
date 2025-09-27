import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Trash, ChevronDown, ChevronUp, Calendar, Clock, Zap, Users, Link2, Trophy, XCircle, AlertCircle } from 'lucide-react';
import { useHistory } from '../contexts/HistoryContext';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

const History = () => {
  const { battleHistory, clearHistory } = useHistory();
  const [expandedRecord, setExpandedRecord] = useState(null);
  const [filter, setFilter] = useState('all');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [selectedDateIndex, setSelectedDateIndex] = useState(0);
  const [selectedBattleType, setSelectedBattleType] = useState('all');
  const [selectedOutcome, setSelectedOutcome] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  
  // Filter records based on multiple criteria
  const getFilteredHistory = () => {
    return battleHistory.filter(record => {
      // Filter by battle type
      const typeMatch = selectedBattleType === 'all' || record.type === selectedBattleType;
      
      // Filter by outcome
      const outcomeMatch = selectedOutcome === 'all' || record.result === selectedOutcome;
      
      return typeMatch && outcomeMatch;
    });
  };
  
  const filteredHistory = getFilteredHistory();
  
  // Group records by date
  const groupedHistory = filteredHistory.reduce((groups, record) => {
    const date = record.date.split('T')[0];
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(record);
    return groups;
  }, {});
  
  // Sort dates in descending order
  const sortedDates = Object.keys(groupedHistory).sort((a, b) => new Date(b) - new Date(a));
  
  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (sortedDates.length === 0) return;
      
      switch (e.key) {
        case 'ArrowUp':
          if (expandedRecord) {
            // Go to previous battle in same date
            const currentDate = sortedDates[selectedDateIndex];
            const battles = groupedHistory[currentDate];
            const currentIndex = battles.findIndex(battle => battle.id === expandedRecord);
            
            if (currentIndex > 0) {
              setExpandedRecord(battles[currentIndex - 1].id);
              setSelectedIndex(currentIndex - 1);
            } else if (selectedDateIndex > 0) {
              // Go to last battle of previous date
              const prevDate = sortedDates[selectedDateIndex - 1];
              const prevBattles = groupedHistory[prevDate];
              setExpandedRecord(prevBattles[prevBattles.length - 1].id);
              setSelectedDateIndex(selectedDateIndex - 1);
              setSelectedIndex(prevBattles.length - 1);
            }
          } else {
            // Navigate between dates
            if (selectedDateIndex > 0) {
              setSelectedDateIndex(selectedDateIndex - 1);
            }
          }
          break;
        case 'ArrowDown':
          if (expandedRecord) {
            // Go to next battle in same date
            const currentDate = sortedDates[selectedDateIndex];
            const battles = groupedHistory[currentDate];
            const currentIndex = battles.findIndex(battle => battle.id === expandedRecord);
            
            if (currentIndex < battles.length - 1) {
              setExpandedRecord(battles[currentIndex + 1].id);
              setSelectedIndex(currentIndex + 1);
            } else if (selectedDateIndex < sortedDates.length - 1) {
              // Go to first battle of next date
              const nextDate = sortedDates[selectedDateIndex + 1];
              const nextBattles = groupedHistory[nextDate];
              setExpandedRecord(nextBattles[0].id);
              setSelectedDateIndex(selectedDateIndex + 1);
              setSelectedIndex(0);
            }
          } else {
            // Navigate between dates
            if (selectedDateIndex < sortedDates.length - 1) {
              setSelectedDateIndex(selectedDateIndex + 1);
            }
          }
          break;
        case 'Enter':
          if (!expandedRecord && sortedDates.length > 0) {
            const currentDate = sortedDates[selectedDateIndex];
            const battles = groupedHistory[currentDate];
            if (battles && battles.length > 0) {
              setExpandedRecord(battles[selectedIndex < battles.length ? selectedIndex : 0].id);
            }
          } else {
            setExpandedRecord(null);
          }
          break;
        case 'Escape':
          setExpandedRecord(null);
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [expandedRecord, selectedDateIndex, selectedIndex, sortedDates, groupedHistory]);
  
  // Toggle record details
  const toggleRecord = (recordId) => {
    if (expandedRecord === recordId) {
      setExpandedRecord(null);
    } else {
      setExpandedRecord(recordId);
    }
  };
  
  // Format date
  const formatDate = (dateString) => {
    try {
      return format(new Date(dateString), 'MMM d, yyyy');
    } catch (error) {
      return dateString.split('T')[0];
    }
  };
  
  // Format time
  const formatTime = (dateString) => {
    try {
      return format(new Date(dateString), 'h:mm a');
    } catch (error) {
      return dateString.split('T')[1].substring(0, 5);
    }
  };
  
  // Handle clear history
  const handleClearHistory = () => {
    if (window.confirm('CLEAR BATTLE HISTORY?')) {
      clearHistory();
    }
  };
  
  // Get icon for battle type
  const getBattleTypeIcon = (type) => {
    switch (type) {
      case 'single':
        return <Zap size={14} className="text-retro-yellow" />;
      case 'team':
        return <Users size={14} className="text-retro-light-blue" />;
      case 'multiplayer':
        return <Link2 size={14} className="text-retro-green" />;
      default:
        return <Zap size={14} className="text-retro-gray" />;
    }
  };
  
  // Get color for battle result
  const getResultColor = (result) => {
    switch (result) {
      case 'win':
        return 'text-retro-green';
      case 'loss':
        return 'text-retro-dark-red';
      case 'draw':
        return 'text-retro-yellow';
      default:
        return 'text-retro-gray';
    }
  };
  
  // Get icon for result
  const getResultIcon = (result) => {
    switch (result) {
      case 'win':
        return <Trophy size={14} className="text-retro-green" />;
      case 'loss':
        return <XCircle size={14} className="text-retro-dark-red" />;
      case 'draw':
        return <AlertCircle size={14} className="text-retro-yellow" />;
      default:
        return null;
    }
  };
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-lg retro-text">BATTLE HISTORY</h1>
        
        <motion.button
          onClick={handleClearHistory}
          disabled={battleHistory.length === 0}
          className={`pixel-btn ${
            battleHistory.length === 0
              ? 'bg-retro-darkest-green cursor-not-allowed'
              : 'btn-red'
          } text-xs`}
          whileHover={{ scale: battleHistory.length === 0 ? 1 : 1.05 }}
          whileTap={{ scale: battleHistory.length === 0 ? 1 : 0.95 }}
        >
          <Trash size={14} />
          <span>CLEAR</span>
        </motion.button>
      </div>
      
      {/* Filters */}
      <motion.div 
        className="retro-dialog mb-4"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className="pixel-card-header flex justify-between items-center">
          <h2 className="text-xs">FILTERS</h2>
          <motion.button
            onClick={() => setShowFilters(!showFilters)}
            className="text-xs"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            {showFilters ? 'HIDE' : 'SHOW'}
          </motion.button>
        </div>
        
        <div className="p-2">

          
          <AnimatePresence>
            {showFilters && (
              <motion.div 
                className="mt-2 pt-2 border-t border-retro-dark-blue"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="text-xs mb-1">RESULT:</div>
                <div className="flex flex-wrap gap-1">
                  <motion.button
                    onClick={() => setSelectedOutcome('all')}
                    className={`px-2 py-1 text-xs ${
                      selectedOutcome === 'all'
                        ? 'bg-retro-blue text-retro-white'
                        : 'bg-retro-dark-blue text-retro-light-green'
                    }`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    ALL
                  </motion.button>
                  
                  <motion.button
                    onClick={() => setSelectedOutcome('win')}
                    className={`px-2 py-1 text-xs flex items-center gap-1 ${
                      selectedOutcome === 'win'
                        ? 'bg-retro-green text-retro-black'
                        : 'bg-retro-dark-blue text-retro-light-green'
                    }`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Trophy size={14} />
                    <span>WINS</span>
                  </motion.button>
                  
                  <motion.button
                    onClick={() => setSelectedOutcome('loss')}
                    className={`px-2 py-1 text-xs flex items-center gap-1 ${
                      selectedOutcome === 'loss'
                        ? 'bg-retro-dark-red text-retro-white'
                        : 'bg-retro-dark-blue text-retro-light-green'
                    }`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <XCircle size={14} />
                    <span>LOSSES</span>
                  </motion.button>
                  
                  <motion.button
                    onClick={() => setSelectedOutcome('draw')}
                    className={`px-2 py-1 text-xs flex items-center gap-1 ${
                      selectedOutcome === 'draw'
                        ? 'bg-retro-yellow text-retro-black'
                        : 'bg-retro-dark-blue text-retro-light-green'
                    }`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <AlertCircle size={14} />
                    <span>DRAWS</span>
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
      
      {/* Battle History */}
      {battleHistory.length === 0 ? (
        <motion.div 
          className="retro-dialog p-4 text-center"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-lg mb-4">NO BATTLE HISTORY</h2>
          <p className="text-xs mb-6">
            YOU HAVEN'T FOUGHT ANY BATTLES YET
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link
                to="/battle"
                className="pixel-btn btn-red text-xs"
              >
                <Zap size={14} />
                <span>START 1V1 BATTLE</span>
              </Link>
            </motion.div>
            
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link
                to="/team-battle"
                className="pixel-btn btn-blue text-xs"
              >
                <Users size={14} />
                <span>START TEAM BATTLE</span>
              </Link>
            </motion.div>
          </div>
        </motion.div>
      ) : filteredHistory.length === 0 ? (
        <motion.div 
          className="retro-dialog p-4 text-center"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-lg mb-4">NO MATCHING RECORDS</h2>
          <p className="text-xs mb-4">
            NO BATTLE RECORDS MATCH YOUR FILTER
          </p>
          <motion.button
            onClick={() => {
              setFilter('all');
              setSelectedBattleType('all');
              setSelectedOutcome('all');
            }}
            className="pixel-btn btn-blue text-xs"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            SHOW ALL BATTLES
          </motion.button>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {sortedDates.map((date, dateIndex) => (
            <motion.div 
              key={date} 
              className="retro-dialog"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: dateIndex * 0.1, duration: 0.3 }}
            >
              <div 
                className={`pixel-card-header flex items-center gap-2 cursor-pointer hover:bg-retro-dark-blue transition-colors ${dateIndex === selectedDateIndex ? 'bg-retro-dark-blue' : ''}`}
                onClick={() => setSelectedDateIndex(dateIndex)}
              >
                <Calendar size={14} />
                <h2 className="text-xs">{formatDate(date)}</h2>
                
                {dateIndex === selectedDateIndex && (
                  <motion.div 
                    className="ml-auto text-retro-yellow"
                    animate={{ x: [0, 3, 0] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                  >
                    ►
                  </motion.div>
                )}
              </div>
              
              <div className="max-h-[500px] overflow-y-auto">
                {groupedHistory[date].map((record, index) => (
                  <motion.div 
                    key={record.id} 
                    className={`border-b border-retro-dark-blue last:border-b-0 ${
                      index % 2 === 0 ? 'bg-retro-darkest-blue bg-opacity-30' : ''
                    }`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: (dateIndex * 0.1) + (index * 0.03) }}
                  >
                    <div 
                      className={`flex items-center cursor-pointer p-3 hover:bg-retro-dark-blue transition-colors ${
                        dateIndex === selectedDateIndex && index === selectedIndex ? 'bg-retro-dark-blue' : ''
                      }`}
                      onClick={() => {
                        toggleRecord(record.id);
                        setSelectedIndex(index);
                        setSelectedDateIndex(dateIndex);
                      }}
                      onMouseEnter={() => setSelectedIndex(index)}
                    >
                      <div className="flex-shrink-0 mr-3">
                        {getBattleTypeIcon(record.type)}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex justify-between items-center">
                          <h3 className="text-xs">
                            {record.type === 'single' && '1V1 BATTLE'}
                            {record.type === 'team' && 'TEAM BATTLE'}
                            {record.type === 'multiplayer' && `VS ${record.opponentName || 'OPPONENT'}`}
                          </h3>
                          
                          <div className="flex items-center gap-3">
                            <span className="text-xs text-retro-gray flex items-center gap-1">
                              <Clock size={10} />
                              {formatTime(record.date)}
                            </span>
                            
                            <div className={`flex items-center gap-1 ${getResultColor(record.result)}`}>
                              {getResultIcon(record.result)}
                              <span className="text-xs">
                                {record.result === 'win' && 'WIN'}
                                {record.result === 'loss' && 'LOSS'}
                                {record.result === 'draw' && 'DRAW'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="ml-2">
                        {expandedRecord === record.id ? (
                          <ChevronUp size={14} className="text-retro-light-green" />
                        ) : (
                          <ChevronDown size={14} className="text-retro-light-green" />
                        )}
                      </div>
                    </div>
                    
                    <AnimatePresence>
                      {expandedRecord === record.id && (
                        <motion.div 
                          className="px-3 pb-3"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                        >
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Player Team */}
                            <div>
                              <h4 className="text-xs text-retro-gray mb-2 flex items-center gap-1">
                                <Users size={12} />
                                <span>YOUR TEAM:</span>
                              </h4>
                              <div className="retro-dialog p-1">
                                {record.playerTeam.map((pokemon, i) => (
                                  <div 
                                    key={i} 
                                    className="flex items-center gap-2 p-1 border-b border-retro-dark-blue last:border-0"
                                  >
                                    <div className="w-6 h-6 flex items-center justify-center bg-retro-dark-blue text-xs text-retro-light-green">
                                      {pokemon.id}
                                    </div>
                                    
                                    <div>
                                      <p className="text-xs uppercase">{pokemon.name}</p>
                                      <p className="text-xs text-retro-gray">Lv.{pokemon.level || 50}</p>
                                    </div>
                                    
                                    <Link 
                                      to={`/pokemon/${pokemon.id}`} 
                                      className="ml-auto text-xs text-retro-light-blue hover:text-retro-white"
                                    >
                                      VIEW
                                    </Link>
                                  </div>
                                ))}
                              </div>
                            </div>
                            
                            {/* Opponent Team */}
                            <div>
                              <h4 className="text-xs text-retro-gray mb-2 flex items-center gap-1">
                                <Users size={12} />
                                <span>OPPONENT TEAM:</span>
                              </h4>
                              <div className="retro-dialog p-1">
                                {record.opponentTeam.map((pokemon, i) => (
                                  <div 
                                    key={i} 
                                    className="flex items-center gap-2 p-1 border-b border-retro-dark-blue last:border-0"
                                  >
                                    <div className="w-6 h-6 flex items-center justify-center bg-retro-dark-blue text-xs text-retro-light-green">
                                      {pokemon.id}
                                    </div>
                                    
                                    <div>
                                      <p className="text-xs uppercase">{pokemon.name}</p>
                                      <p className="text-xs text-retro-gray">Lv.{pokemon.level || 50}</p>
                                    </div>
                                    
                                    <Link 
                                      to={`/pokemon/${pokemon.id}`} 
                                      className="ml-auto text-xs text-retro-light-blue hover:text-retro-white"
                                    >
                                      VIEW
                                    </Link>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                          
                          {/* Battle Details */}
                          <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-center">
                            <div className="retro-dialog p-2">
                              <p className="text-retro-gray">TYPE</p>
                              <p className="uppercase">{record.type}</p>
                            </div>
                            <div className="retro-dialog p-2">
                              <p className="text-retro-gray">RESULT</p>
                              <p className={getResultColor(record.result)}>
                                {record.result.toUpperCase()}
                              </p>
                            </div>
                            <div className="retro-dialog p-2">
                              <p className="text-retro-gray">DATE</p>
                              <p>{formatDate(record.date)}</p>
                            </div>
                          </div>
                          
                          {/* Battle Actions */}
                          <div className="flex justify-end mt-3 gap-2">
                            {record.type === 'single' && (
                              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                                <Link
                                  to={`/battle?pokemon=${record.playerTeam[0].id}`}
                                  className="pixel-btn btn-red text-xs py-1 px-2"
                                >
                                  <Zap size={14} />
                                  <span>REMATCH</span>
                                </Link>
                              </motion.div>
                            )}
                            
                            {record.type === 'team' && (
                              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                                <Link
                                  to="/team-battle"
                                  className="pixel-btn btn-blue text-xs py-1 px-2"
                                >
                                  <Users size={14} />
                                  <span>NEW TEAM BATTLE</span>
                                </Link>
                              </motion.div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      )}
      
      {/* Stats Panel */}
      {battleHistory.length > 0 && (
        <motion.div 
          className="retro-dialog p-3 mt-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <h3 className="text-xs mb-2">BATTLE STATISTICS</h3>
          
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-xs text-center">
            <div className="retro-dialog p-2">
              <p className="text-retro-gray">TOTAL</p>
              <p className="text-lg text-retro-light-blue">{battleHistory.length}</p>
            </div>
            
            <div className="retro-dialog p-2">
              <p className="text-retro-gray">WINS</p>
              <p className="text-lg text-retro-green">
                {battleHistory.filter(b => b.result === 'win').length}
              </p>
            </div>
            
            <div className="retro-dialog p-2">
              <p className="text-retro-gray">LOSSES</p>
              <p className="text-lg text-retro-dark-red">
                {battleHistory.filter(b => b.result === 'loss').length}
              </p>
            </div>
            
            <div className="retro-dialog p-2">
              <p className="text-retro-gray">1V1</p>
              <p className="text-lg text-retro-yellow">
                {battleHistory.filter(b => b.type === 'single').length}
              </p>
            </div>
            
            <div className="retro-dialog p-2">
              <p className="text-retro-gray">TEAM</p>
              <p className="text-lg text-retro-light-blue">
                {battleHistory.filter(b => b.type === 'team').length}
              </p>
            </div>
            
            <div className="retro-dialog p-2">
              <p className="text-retro-gray">VS</p>
              <p className="text-lg text-retro-green">
                {battleHistory.filter(b => b.type === 'multiplayer').length}
              </p>
            </div>
          </div>
        </motion.div>
      )}
      
      {/* Controls Help */}
      <div className="text-box text-xs mt-4">
        <p>USE ARROW KEYS TO NAVIGATE</p>
        <p>PRESS ENTER TO EXPAND/COLLAPSE DETAILS</p>
        <p>PRESS ESC TO CLOSE EXPANDED VIEW</p>
      </div>
    </motion.div>
  );
};

export default History;