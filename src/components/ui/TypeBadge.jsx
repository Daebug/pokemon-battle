const TypeBadge = ({ type, size = 'normal' }) => {
    const typeColors = {
      normal: 'var(--type-normal)',
      fire: 'var(--type-fire)',
      water: 'var(--type-water)',
      electric: 'var(--type-electric)',
      grass: 'var(--type-grass)',
      ice: 'var(--type-ice)',
      fighting: 'var(--type-fighting)',
      poison: 'var(--type-poison)',
      ground: 'var(--type-ground)',
      flying: 'var(--type-flying)',
      psychic: 'var(--type-psychic)',
      bug: 'var(--type-bug)',
      rock: 'var(--type-rock)',
      ghost: 'var(--type-ghost)',
      dragon: 'var(--type-dragon)',
      dark: 'var(--type-dark)',
      steel: 'var(--type-steel)',
      fairy: 'var(--type-fairy)',
    };
    
    const lowerType = type.toLowerCase();
    const backgroundColor = typeColors[lowerType] || 'var(--retro-gray)';
    
    // Get type icon
    const getTypeIcon = (type) => {
      switch(lowerType) {
        case 'normal': return '⚪';
        case 'fire': return '🔥';
        case 'water': return '💧';
        case 'electric': return '⚡';
        case 'grass': return '🌿';
        case 'ice': return '❄️';
        case 'fighting': return '👊';
        case 'poison': return '☠️';
        case 'ground': return '🌋';
        case 'flying': return '🦅';
        case 'psychic': return '🔮';
        case 'bug': return '🐛';
        case 'rock': return '🪨';
        case 'ghost': return '👻';
        case 'dragon': return '🐉';
        case 'dark': return '🌑';
        case 'steel': return '⚙️';
        case 'fairy': return '✨';
        default: return '';
      }
    };
  
    // Size classes for responsive design
    const sizeClasses = {
      small: 'text-[0.5rem] py-[0.1rem] px-[0.2rem]',
      normal: 'text-xs py-1 px-2',
      large: 'text-sm py-1 px-3'
    };
  
    // Apply appropriate sizing class
    const sizeClass = sizeClasses[size] || sizeClasses.normal;
    
    return (
      <span 
        className={`type-badge retro-border inline-flex items-center truncate ${sizeClass}`}
        style={{ 
          backgroundColor, 
          boxShadow: `0 2px 4px rgba(0,0,0,0.3)`,
          borderRadius: '4px',
          transition: 'all 0.2s ease',
          transform: 'translateY(0)'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,0,0,0.4)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.3)';
        }}
      >
        <span className={size === 'small' ? 'mr-[0.1rem]' : 'mr-1'}>{getTypeIcon(lowerType)}</span>
        <span className="truncate">{type.toUpperCase()}</span>
      </span>
    );
  };
  
  export default TypeBadge;