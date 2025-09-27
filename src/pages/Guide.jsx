import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  BookOpen, Zap, Shield, Users, Link2, Calendar,
  ChevronRight, ArrowRight, Info, MessageCircle
} from 'lucide-react';

const Guide = () => {
  const [activeSection, setActiveSection] = useState('getting-started');
  const [selectedMenuIndex, setSelectedMenuIndex] = useState(0);
  
  const sections = [
    {
      id: 'getting-started',
      title: 'GETTING STARTED',
      icon: <BookOpen size={14} />
    },
    {
      id: 'battle-mechanics',
      title: 'BATTLE MECHANICS',
      icon: <Zap size={14} />
    },
    {
      id: 'type-effectiveness',
      title: 'TYPE CHART',
      icon: <Shield size={14} />
    },
    {
      id: 'team-building',
      title: 'TEAM BUILDING',
      icon: <Users size={14} />
    },
    {
      id: 'multiplayer',
      title: 'MULTIPLAYER',
      icon: <Link2 size={14} />
    },
    {
      id: 'faq',
      title: 'FAQ',
      icon: <MessageCircle size={14} />
    }
  ];

  // Keyboard navigation for menu
  useEffect(() => {
    const handleKeyDown = (e) => {
      switch (e.key) {
        case 'ArrowUp':
          setSelectedMenuIndex(prev => {
            const newIndex = Math.max(0, prev - 1);
            setActiveSection(sections[newIndex].id);
            return newIndex;
          });
          break;
        case 'ArrowDown':
          setSelectedMenuIndex(prev => {
            const newIndex = Math.min(sections.length - 1, prev + 1);
            setActiveSection(sections[newIndex].id);
            return newIndex;
          });
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sections]);
  
  return (
    <div>
      <h1 className="text-lg retro-text mb-4">GAME GUIDE</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="retro-menu sticky top-4">
            <div className="pixel-card-header flex items-center gap-2">
              <BookOpen size={14} />
              <h2 className="text-xs">CONTENTS</h2>
            </div>
            
            <div className="p-1">
              {sections.map((section, index) => (
                <button
                  key={section.id}
                  onClick={() => {
                    setActiveSection(section.id);
                    setSelectedMenuIndex(index);
                  }}
                  onMouseEnter={() => setSelectedMenuIndex(index)}
                  className={`retro-menu-item text-xs flex items-center justify-between w-full ${
                    activeSection === section.id ? 'active' : ''
                  }`}
                >
                  <div className="flex items-center gap-1">
                    {section.icon}
                    <span>{section.title}</span>
                  </div>
                  
                  {activeSection === section.id && (
                    <ChevronRight size={12} />
                  )}
                </button>
              ))}
            </div>
            
            <div className="p-2 bg-retro-darkest-blue mt-2">
              <div className="flex items-center gap-1 text-retro-yellow mb-1">
                <Info size={14} />
                <span className="text-xs">TIP</span>
              </div>
              <p className="text-xs">
                PRESS UP/DOWN ARROWS TO NAVIGATE SECTIONS
              </p>
            </div>
          </div>
        </div>
        
        {/* Content */}
        <div className="lg:col-span-3">
          <div className="retro-dialog">
            <div className="pixel-card-header flex items-center gap-2">
              {sections.find(section => section.id === activeSection)?.icon}
              <h2 className="text-sm">{sections.find(section => section.id === activeSection)?.title}</h2>
            </div>
            
            <div className="p-4 max-h-[70vh] overflow-y-auto">
              {/* Getting Started */}
              {activeSection === 'getting-started' && (
                <div className="space-y-4">
                  <div className="bg-retro-darkest-blue p-2 border-l-2 border-retro-light-blue">
                    <p className="text-xs">
                      WELCOME TO THE POKEMON BATTLE SIMULATOR! THIS GUIDE WILL HELP YOU UNDERSTAND THE GAME.
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="text-sm mb-2">NAVIGATION</h3>
                    <p className="text-xs mb-2">
                      THE MAIN NAVIGATION IS AT THE TOP OF THE SCREEN:
                    </p>
                    
                    <div className="retro-grid">
                      <div className="retro-dialog p-2">
                        <div className="flex gap-1 mb-1">
                          <BookOpen size={12} className="text-retro-light-blue" />
                          <h4 className="text-xs">POKEDEX</h4>
                        </div>
                        <p className="text-xs text-retro-gray">
                          BROWSE ALL POKEMON
                        </p>
                      </div>
                      
                      <div className="retro-dialog p-2">
                        <div className="flex gap-1 mb-1">
                          <Users size={12} className="text-retro-green" />
                          <h4 className="text-xs">TEAMS</h4>
                        </div>
                        <p className="text-xs text-retro-gray">
                          CREATE & MANAGE TEAMS
                        </p>
                      </div>
                      
                      <div className="retro-dialog p-2">
                        <div className="flex gap-1 mb-1">
                          <Zap size={12} className="text-retro-yellow" />
                          <h4 className="text-xs">BATTLE</h4>
                        </div>
                        <p className="text-xs text-retro-gray">
                          1V1 AND TEAM BATTLES
                        </p>
                      </div>
                      
                      <div className="retro-dialog p-2">
                        <div className="flex gap-1 mb-1">
                          <Calendar size={12} className="text-retro-light-blue" />
                          <h4 className="text-xs">HISTORY</h4>
                        </div>
                        <p className="text-xs text-retro-gray">
                          VIEW PAST BATTLES
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-sm mb-2">QUICK START</h3>
                    <ol className="space-y-2 ml-4">
                      <li>
                        <span className="text-xs">EXPLORE THE POKEDEX</span>
                        <p className="text-xs text-retro-gray mt-1">
                          DISCOVER POKEMON STATS AND TYPES
                        </p>
                      </li>
                      
                      <li>
                        <span className="text-xs">CREATE A TEAM</span>
                        <p className="text-xs text-retro-gray mt-1">
                          ADD UP TO 6 POKEMON TO YOUR TEAM
                        </p>
                      </li>
                      
                      <li>
                        <span className="text-xs">START A BATTLE</span>
                        <p className="text-xs text-retro-gray mt-1">
                          CHOOSE 1V1, TEAM BATTLE, OR MULTIPLAYER
                        </p>
                      </li>
                    </ol>
                  </div>
                  
                  <div className="flex justify-end">
                    <button
                      onClick={() => {
                        setActiveSection('battle-mechanics');
                        setSelectedMenuIndex(1);
                      }}
                      className="text-xs flex items-center gap-1 text-retro-light-blue"
                    >
                      <span>NEXT: BATTLE MECHANICS</span>
                      <ArrowRight size={12} />
                    </button>
                  </div>
                </div>
              )}
              
              {/* Battle Mechanics */}
              {activeSection === 'battle-mechanics' && (
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm mb-2">HOW BATTLES WORK</h3>
                    <p className="text-xs mb-2">
                      BATTLES FOLLOW THE CORE MECHANICS OF POKEMON GAMES:
                    </p>
                    
                    <div className="space-y-1 text-xs">
                      <div className="flex items-start gap-1">
                        <div className="flex-shrink-0 mt-1">•</div>
                        <p>BATTLES ARE TURN-BASED: EACH PLAYER SELECTS A MOVE</p>
                      </div>
                      <div className="flex items-start gap-1">
                        <div className="flex-shrink-0 mt-1">•</div>
                        <p>POKEMON WITH HIGHER SPEED USUALLY GOES FIRST</p>
                      </div>
                      <div className="flex items-start gap-1">
                        <div className="flex-shrink-0 mt-1">•</div>
                        <p>WHEN A POKEMON'S HP REACHES 0, IT FAINTS</p>
                      </div>
                      <div className="flex items-start gap-1">
                        <div className="flex-shrink-0 mt-1">•</div>
                        <p>THE BATTLE ENDS WHEN ALL POKEMON ON ONE SIDE FAINT</p>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-sm mb-2">DAMAGE CALCULATION</h3>
                    <p className="text-xs mb-2">
                      SEVERAL FACTORS AFFECT DAMAGE:
                    </p>
                    
                    <div className="retro-grid">
                      <div className="retro-dialog p-2">
                        <h4 className="text-xs mb-1">ATTACK & DEFENSE</h4>
                        <p className="text-xs text-retro-gray">
                          PHYSICAL MOVES USE ATK/DEF. SPECIAL MOVES USE SP.ATK/SP.DEF.
                        </p>
                      </div>
                      
                      <div className="retro-dialog p-2">
                        <h4 className="text-xs mb-1">MOVE POWER</h4>
                        <p className="text-xs text-retro-gray">
                          EACH MOVE HAS A BASE POWER VALUE.
                        </p>
                      </div>
                      
                      <div className="retro-dialog p-2">
                        <h4 className="text-xs mb-1">TYPE EFFECTIVENESS</h4>
                        <p className="text-xs text-retro-gray">
                          MOVES CAN BE SUPER EFFECTIVE (2X), NOT VERY EFFECTIVE (0.5X), OR NO EFFECT (0X).
                        </p>
                      </div>
                      
                      <div className="retro-dialog p-2">
                        <h4 className="text-xs mb-1">STAB BONUS</h4>
                        <p className="text-xs text-retro-gray">
                          SAME TYPE ATTACK BONUS: +50% DAMAGE WHEN MOVE MATCHES POKEMON TYPE.
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-sm mb-2">BATTLE TYPES</h3>
                    
                    <div className="space-y-2">
                      <div className="retro-dialog p-2 border-l-2 border-retro-yellow">
                        <h4 className="text-xs text-retro-yellow mb-1">1V1 BATTLE</h4>
                        <p className="text-xs text-retro-gray">
                          A SIMPLE BATTLE BETWEEN TWO INDIVIDUAL POKEMON.
                        </p>
                        <Link
                          to="/battle"
                          className="mt-1 inline-block text-xs text-retro-yellow"
                        >
                          START A 1V1 BATTLE →
                        </Link>
                      </div>
                      
                      <div className="retro-dialog p-2 border-l-2 border-retro-light-blue">
                        <h4 className="text-xs text-retro-light-blue mb-1">TEAM BATTLE</h4>
                        <p className="text-xs text-retro-gray">
                          BATTLE WITH UP TO 6 POKEMON. WHEN ONE FAINTS, THE NEXT ONE TAKES ITS PLACE.
                        </p>
                        <Link
                          to="/team-battle"
                          className="mt-1 inline-block text-xs text-retro-light-blue"
                        >
                          START A TEAM BATTLE →
                        </Link>
                      </div>
                      
                      <div className="retro-dialog p-2 border-l-2 border-retro-green">
                        <h4 className="text-xs text-retro-green mb-1">MULTIPLAYER BATTLE</h4>
                        <p className="text-xs text-retro-gray">
                          BATTLE OTHER PLAYERS ON THE SAME NETWORK.
                        </p>
                        <Link
                          to="/multiplayer"
                          className="mt-1 inline-block text-xs text-retro-green"
                        >
                          START A MULTIPLAYER BATTLE →
                        </Link>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-end">
                    <button
                      onClick={() => {
                        setActiveSection('type-effectiveness');
                        setSelectedMenuIndex(2);
                      }}
                      className="text-xs flex items-center gap-1 text-retro-light-blue"
                    >
                      <span>NEXT: TYPE CHART</span>
                      <ArrowRight size={12} />
                    </button>
                  </div>
                </div>
              )}
              
              {/* Type Effectiveness */}
              {activeSection === 'type-effectiveness' && (
                <div className="space-y-4">
                  <div className="retro-dialog p-2">
                    <h3 className="text-sm mb-2">POKEMON TYPES</h3>
                    <p className="text-xs mb-2">
                      EACH POKEMON HAS ONE OR TWO TYPES THAT DETERMINE STRENGTHS AND WEAKNESSES:
                    </p>
                    
                    <div className="grid grid-cols-3 md:grid-cols-6 gap-1">
                      <div className="bg-retro-gray p-1 text-center text-retro-black text-xs">NORMAL</div>
                      <div className="bg-retro-dark-red p-1 text-center text-xs">FIRE</div>
                      <div className="bg-retro-light-blue p-1 text-center text-xs">WATER</div>
                      <div className="bg-retro-yellow p-1 text-center text-retro-black text-xs">ELECTRIC</div>
                      <div className="bg-retro-green p-1 text-center text-xs">GRASS</div>
                      <div className="bg-retro-light-blue p-1 text-center text-xs">ICE</div>
                      <div className="bg-retro-red p-1 text-center text-xs">FIGHTING</div>
                      <div className="bg-retro-dark-blue p-1 text-center text-xs">POISON</div>
                      <div className="bg-retro-dark-red p-1 text-center text-xs">GROUND</div>
                      <div className="bg-retro-light-blue p-1 text-center text-xs">FLYING</div>
                      <div className="bg-retro-red p-1 text-center text-xs">PSYCHIC</div>
                      <div className="bg-retro-green p-1 text-center text-xs">BUG</div>
                      <div className="bg-retro-gray p-1 text-center text-retro-black text-xs">ROCK</div>
                      <div className="bg-retro-dark-blue p-1 text-center text-xs">GHOST</div>
                      <div className="bg-retro-dark-blue p-1 text-center text-xs">DRAGON</div>
                      <div className="bg-retro-black p-1 text-center text-xs">DARK</div>
                      <div className="bg-retro-gray p-1 text-center text-retro-black text-xs">STEEL</div>
                      <div className="bg-retro-red p-1 text-center text-xs">FAIRY</div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-sm mb-2">TYPE MATCHUPS</h3>
                    <p className="text-xs mb-2">
                      COMMON TYPE EFFECTIVENESS RELATIONSHIPS:
                    </p>
                    
                    <div className="retro-dialog p-2 mb-2">
                      <div className="flex gap-2 text-xs mb-1">
                        <span className="text-retro-green">SUPER EFFECTIVE (2X)</span>
                        <span className="text-retro-dark-red">NOT EFFECTIVE (0.5X)</span>
                        <span className="text-retro-gray">NO EFFECT (0X)</span>
                      </div>
                    </div>
                    
                    <div className="space-y-1">
                      <div className="retro-dialog p-1">
                        <div className="grid grid-cols-3 text-xs">
                          <div className="text-center font-bold">TYPE</div>
                          <div className="text-center font-bold text-retro-green">STRONG VS</div>
                          <div className="text-center font-bold text-retro-dark-red">WEAK VS</div>
                        </div>
                      </div>
                      
                      <div className="retro-dialog p-1">
                        <div className="grid grid-cols-3 text-xs">
                          <div className="text-center">FIRE</div>
                          <div className="text-center text-retro-green">GRASS, ICE, BUG, STEEL</div>
                          <div className="text-center text-retro-dark-red">WATER, ROCK, GROUND</div>
                        </div>
                      </div>
                      
                      <div className="retro-dialog p-1">
                        <div className="grid grid-cols-3 text-xs">
                          <div className="text-center">WATER</div>
                          <div className="text-center text-retro-green">FIRE, GROUND, ROCK</div>
                          <div className="text-center text-retro-dark-red">ELECTRIC, GRASS</div>
                        </div>
                      </div>
                      
                      <div className="retro-dialog p-1">
                        <div className="grid grid-cols-3 text-xs">
                          <div className="text-center">ELECTRIC</div>
                          <div className="text-center text-retro-green">WATER, FLYING</div>
                          <div className="text-center text-retro-dark-red">GROUND</div>
                        </div>
                      </div>
                      
                      <div className="retro-dialog p-1">
                        <div className="grid grid-cols-3 text-xs">
                          <div className="text-center">GRASS</div>
                          <div className="text-center text-retro-green">WATER, GROUND, ROCK</div>
                          <div className="text-center text-retro-dark-red">FIRE, ICE, POISON, FLYING, BUG</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-sm mb-2">STAB EXPLAINED</h3>
                    <div className="retro-dialog p-2 text-xs">
                      <p className="mb-1">
                        SAME TYPE ATTACK BONUS (STAB) GIVES A 50% DAMAGE BOOST:
                      </p>
                      <div className="space-y-1 ml-2">
                        <div className="flex items-start gap-1">
                          <div>•</div>
                          <p>A FIRE POKEMON USING A FIRE MOVE GETS +50% DAMAGE</p>
                        </div>
                        <div className="flex items-start gap-1">
                          <div>•</div>
                          <p>A WATER/GROUND POKEMON GETS STAB ON BOTH WATER AND GROUND MOVES</p>
                        </div>
                        <div className="flex items-start gap-1">
                          <div>•</div>
                          <p>STAB AND TYPE EFFECTIVENESS STACK: 2X EFFECTIVE + STAB = 3X DAMAGE</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-end">
                    <button
                      onClick={() => {
                        setActiveSection('team-building');
                        setSelectedMenuIndex(3);
                      }}
                      className="text-xs flex items-center gap-1 text-retro-light-blue"
                    >
                      <span>NEXT: TEAM BUILDING</span>
                      <ArrowRight size={12} />
                    </button>
                  </div>
                </div>
              )}
              
              {/* Team Building */}
              {activeSection === 'team-building' && (
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm mb-2">CREATING A TEAM</h3>
                    <p className="text-xs mb-2">
                      BUILD A BALANCED TEAM OF UP TO 6 POKEMON:
                    </p>
                    
                    <div className="space-y-1">
                      <div className="retro-dialog p-2">
                        <h4 className="text-xs mb-1">1. GO TO TEAMS SECTION</h4>
                        <p className="text-xs text-retro-gray">
                          ACCESS THE TEAMS SECTION FROM THE MAIN MENU
                        </p>
                      </div>
                      
                      <div className="retro-dialog p-2">
                        <h4 className="text-xs mb-1">2. CREATE NEW TEAM</h4>
                        <p className="text-xs text-retro-gray">
                          CLICK THE + ICON TO CREATE A NEW TEAM AND NAME IT
                        </p>
                      </div>
                      
                      <div className="retro-dialog p-2">
                        <h4 className="text-xs mb-1">3. ADD POKEMON TO TEAM</h4>
                        <p className="text-xs text-retro-gray">
                          ADD UP TO 6 POKEMON TO YOUR TEAM
                        </p>
                      </div>
                      
                      <div className="retro-dialog p-2">
                        <h4 className="text-xs mb-1">4. MANAGE TEAMS</h4>
                        <p className="text-xs text-retro-gray">
                          CREATE MULTIPLE TEAMS, EDIT NAMES, REMOVE POKEMON
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-sm mb-2">TEAM BUILDING TIPS</h3>
                    
                    <div className="retro-grid">
                      <div className="retro-dialog p-2">
                        <h4 className="text-xs mb-1">TYPE COVERAGE</h4>
                        <p className="text-xs text-retro-gray">
                          USE DIVERSE TYPES TO COVER WEAKNESSES
                        </p>
                      </div>
                      
                      <div className="retro-dialog p-2">
                        <h4 className="text-xs mb-1">BALANCE STATS</h4>
                        <p className="text-xs text-retro-gray">
                          MIX OFFENSIVE AND DEFENSIVE POKEMON
                        </p>
                      </div>
                      
                      <div className="retro-dialog p-2">
                        <h4 className="text-xs mb-1">SPEED TIERS</h4>
                        <p className="text-xs text-retro-gray">
                          INCLUDE FAST POKEMON TO ATTACK FIRST
                        </p>
                      </div>
                      
                      <div className="retro-dialog p-2">
                        <h4 className="text-xs mb-1">MOVE COVERAGE</h4>
                        <p className="text-xs text-retro-gray">
                          USE MOVES OF DIFFERENT TYPES
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="retro-dialog p-2 border-l-2 border-retro-light-blue">
                    <h4 className="text-xs text-retro-light-blue mb-1">STARTER TEAMS</h4>
                    <p className="text-xs mb-2">
                      CLASSIC POKEMON THAT WORK WELL TOGETHER:
                    </p>
                    
                    <div className="retro-grid">
                      <div className="retro-dialog p-2">
                        <h5 className="text-xs mb-1">BALANCED TEAM:</h5>
                        <div className="text-xs text-retro-gray space-y-1">
                          <p>CHARIZARD (FIRE/FLYING)</p>
                          <p>BLASTOISE (WATER)</p>
                          <p>VENUSAUR (GRASS/POISON)</p>
                          <p>PIKACHU (ELECTRIC)</p>
                          <p>SNORLAX (NORMAL)</p>
                          <p>GENGAR (GHOST/POISON)</p>
                        </div>
                      </div>
                      
                      <div className="retro-dialog p-2">
                        <h5 className="text-xs mb-1">OFFENSIVE TEAM:</h5>
                        <div className="text-xs text-retro-gray space-y-1">
                          <p>GYARADOS (WATER/FLYING)</p>
                          <p>ARCANINE (FIRE)</p>
                          <p>JOLTEON (ELECTRIC)</p>
                          <p>TYRANITAR (ROCK/DARK)</p>
                          <p>ALAKAZAM (PSYCHIC)</p>
                          <p>DRAGONITE (DRAGON/FLYING)</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-end">
                    <button
                      onClick={() => {
                        setActiveSection('multiplayer');
                        setSelectedMenuIndex(4);
                      }}
                      className="text-xs flex items-center gap-1 text-retro-light-blue"
                    >
                      <span>NEXT: MULTIPLAYER</span>
                      <ArrowRight size={12} />
                    </button>
                  </div>
                </div>
              )}
              
              {/* Multiplayer */}
              {activeSection === 'multiplayer' && (
                <div className="space-y-4">
                  <div className="retro-dialog p-2 border-l-2 border-retro-green">
                    <p className="text-xs">
                      CHALLENGE YOUR FRIENDS TO POKEMON BATTLES! THE MULTIPLAYER FEATURE ALLOWS TWO PLAYERS ON THE SAME NETWORK TO BATTLE.
                    </p>
                  </div>
                  
                  <div>
                    <h3 className="text-sm mb-2">MULTIPLAYER SETUP</h3>
                    
                    <div className="space-y-1">
                      <div className="retro-dialog p-2">
                        <h4 className="text-xs mb-1">1. CREATE ROOM (HOST)</h4>
                        <p className="text-xs text-retro-gray">
                          ONE PLAYER CREATES A BATTLE ROOM AND BECOMES THE HOST, RECEIVING A ROOM CODE TO SHARE.
                        </p>
                        <div className="text-xs text-retro-gray mt-1 space-y-1 ml-2">
                          <p>• GO TO MULTIPLAYER SECTION</p>
                          <p>• ENTER YOUR NAME</p>
                          <p>• CLICK "CREATE ROOM"</p>
                          <p>• SHARE THE ROOM CODE WITH YOUR FRIEND</p>
                        </div>
                      </div>
                      
                      <div className="retro-dialog p-2">
                        <h4 className="text-xs mb-1">2. JOIN ROOM (GUEST)</h4>
                        <p className="text-xs text-retro-gray">
                          THE SECOND PLAYER JOINS USING THE ROOM CODE PROVIDED BY THE HOST.
                        </p>
                        <div className="text-xs text-retro-gray mt-1 space-y-1 ml-2">
                          <p>• GO TO MULTIPLAYER SECTION</p>
                          <p>• ENTER YOUR NAME</p>
                          <p>• ENTER THE ROOM CODE</p>
                          <p>• CLICK "JOIN ROOM"</p>
                        </div>
                      </div>
                      
                      <div className="retro-dialog p-2">
                        <h4 className="text-xs mb-1">3. BUILD TEAMS & BATTLE</h4>
                        <p className="text-xs text-retro-gray">
                          BOTH PLAYERS SELECT POKEMON, MARK READY, AND START THE BATTLE.
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-sm mb-2">NETWORK REQUIREMENTS</h3>
                    <div className="retro-dialog p-2">
                      <p className="text-xs mb-2">
                        FOR MULTIPLAYER TO WORK PROPERLY:
                      </p>
                      
                      <div className="space-y-1 text-xs ml-2">
                        <div className="flex items-start gap-1">
                          <div>•</div>
                          <p><span className="text-retro-white">SAME NETWORK:</span> BOTH PLAYERS NEED TO BE ON THE SAME LOCAL NETWORK (WIFI)</p>
                        </div>
                        <div className="flex items-start gap-1">
                          <div>•</div>
                          <p><span className="text-retro-white">WEBSOCKETS:</span> THE GAME USES WEBSOCKETS FOR COMMUNICATION</p>
                        </div>
                        <div className="flex items-start gap-1">
                          <div>•</div>
                          <p><span className="text-retro-white">SERVER:</span> THE MULTIPLAYER SERVER NEEDS TO BE RUNNING</p>
                        </div>
                        <div className="flex items-start gap-1">
                          <div>•</div>
                          <p><span className="text-retro-white">FIREWALL:</span> ALLOW CONNECTIONS TO PORT 3001</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="retro-dialog p-2 border-l-2 border-retro-light-blue">
                    <h4 className="text-xs text-retro-light-blue mb-1">MULTIPLAYER ETIQUETTE</h4>
                    <div className="space-y-1 text-xs ml-2">
                      <div className="flex items-start gap-1">
                        <div>•</div>
                        <p>DON'T DISCONNECT DURING BATTLES</p>
                      </div>
                      <div className="flex items-start gap-1">
                        <div>•</div>
                        <p>TAKE TURNS PROMPTLY</p>
                      </div>
                      <div className="flex items-start gap-1">
                        <div>•</div>
                        <p>BE A GOOD SPORT WIN OR LOSE</p>
                      </div>
                      <div className="flex items-start gap-1">
                        <div>•</div>
                        <p>BUILD BALANCED TEAMS</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-center">
                    <Link
                      to="/multiplayer"
                      className="pixel-btn btn-green text-xs"
                    >
                      <Link2 size={14} />
                      <span>START MULTIPLAYER</span>
                    </Link>
                  </div>
                  
                  <div className="flex justify-end">
                    <button
                      onClick={() => {
                        setActiveSection('faq');
                        setSelectedMenuIndex(5);
                      }}
                      className="text-xs flex items-center gap-1 text-retro-light-blue"
                    >
                      <span>NEXT: FAQ</span>
                      <ArrowRight size={12} />
                    </button>
                  </div>
                </div>
              )}
              
              {/* FAQ */}
              {activeSection === 'faq' && (
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm mb-2">FREQUENTLY ASKED QUESTIONS</h3>
                    
                    <div className="space-y-1">
                      <div className="retro-dialog p-2">
                        <h4 className="text-xs mb-1">HOW DO I SAVE MY TEAMS?</h4>
                        <p className="text-xs text-retro-gray">
                          TEAMS ARE AUTOMATICALLY SAVED TO YOUR BROWSER'S LOCAL STORAGE. THEY WILL PERSIST BETWEEN SESSIONS.
                        </p>
                      </div>
                      
                      <div className="retro-dialog p-2">
                        <h4 className="text-xs mb-1">HOW DO TYPE ADVANTAGES WORK?</h4>
                        <p className="text-xs text-retro-gray">
                          MOVES CAN DEAL DIFFERENT AMOUNTS OF DAMAGE: SUPER EFFECTIVE (2X), NOT VERY EFFECTIVE (0.5X), OR NO EFFECT (0X).
                        </p>
                      </div>
                      
                      <div className="retro-dialog p-2">
                        <h4 className="text-xs mb-1">CAN I USE ALL POKEMON?</h4>
                        <p className="text-xs text-retro-gray">
                          THIS SIMULATOR USES POKEAPI, WHICH INCLUDES POKEMON FROM ALL GENERATIONS.
                        </p>
                      </div>
                      
                      <div className="retro-dialog p-2">
                        <h4 className="text-xs mb-1">HOW IS TURN ORDER DETERMINED?</h4>
                        <p className="text-xs text-retro-gray">
                          THE POKEMON WITH THE HIGHER SPEED STAT GOES FIRST. IF EQUAL, IT'S RANDOM.
                        </p>
                      </div>
                      
                      <div className="retro-dialog p-2">
                        <h4 className="text-xs mb-1">WHAT ARE THE STAR RATINGS?</h4>
                        <p className="text-xs text-retro-gray">
                          STAR RATINGS REPRESENT A POKEMON'S OVERALL STRENGTH BASED ON TOTAL BASE STATS.
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="retro-dialog p-2 border-l-2 border-retro-yellow">
                    <h4 className="text-xs text-retro-yellow mb-1">STILL HAVE QUESTIONS?</h4>
                    <p className="text-xs text-retro-gray">
                      IF YOU HAVE ADDITIONAL QUESTIONS:
                    </p>
                    <div className="text-xs text-retro-gray mt-1 space-y-1 ml-2">
                      <div className="flex items-start gap-1">
                        <div>•</div>
                        <p>CHECK OTHER SECTIONS OF THIS GUIDE</p>
                      </div>
                      <div className="flex items-start gap-1">
                        <div>•</div>
                        <p>LOOK FOR GALE IN THE CORNER FOR HELP</p>
                      </div>
                      <div className="flex items-start gap-1">
                        <div>•</div>
                        <p>EXPERIMENT WITH DIFFERENT FEATURES</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-center mt-4">
                    <Link
                      to="/"
                      className="pixel-btn btn-blue text-xs"
                    >
                      <Zap size={14} />
                      <span>RETURN TO MAIN MENU</span>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Controls Help */}
      <div className="text-box text-xs mt-4">
        <p>USE UP/DOWN ARROWS TO NAVIGATE MENU</p>
      </div>
    </div>
  );
};

export default Guide;