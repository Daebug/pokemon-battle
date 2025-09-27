# PokéBattle - Pokemon Battle Simulator

A modern, responsive Pokemon battle simulator built with React and Node.js. Experience classic Pokemon battles with real-time multiplayer support, team building, and authentic battle mechanics.

## Features

### 🎮 Battle Modes

- **Single Battle**: Quick 1v1 Pokemon battles against AI
- **Team Battle**: Full 6v6 team battles with strategic depth
- **Multiplayer Battle**: Real-time battles with friends via QR code or session ID

### 🎯 Core Gameplay

- **Authentic Battle System**: Type effectiveness, STAB (Same Type Attack Bonus), and damage calculations based on Pokemon stats
- **AI Difficulty Levels**: Four difficulty modes with varying AI intelligence and stat adjustments
  - Random: Completely random move selection
  - Basic: 50% chance of type-effective moves
  - Smart: 80% chance of optimal damage moves
  - Strategic: 95% chance of best moves with STAB consideration
- **Team Building**: Create and save custom teams with Pokemon from the first 151
- **Favorites System**: Save your favorite Pokemon for quick access

### 📱 User Experience

- **Responsive Design**: Optimized for both mobile and desktop with GameBoy-inspired retro styling
- **Orientation Support**: Smart orientation recommendations for different battle modes
- **Loading Animations**: GameBoy-style boot screen with animated Pokemon sprites
- **Real-time Updates**: Live battle updates and multiplayer synchronization

### 📊 Data Management

- **Pokemon Database**: Integration with PokeAPI for authentic Pokemon data
- **Battle History**: Track your battle results and statistics
- **Local Storage**: All data stored locally in browser - teams, favorites, battle history, and settings
- **Offline Capable**: No external database required, works completely offline

## Tech Stack

### Frontend

- **React 19** - Modern React with hooks and context
- **React Router DOM** - Client-side routing
- **Tailwind CSS 4** - Utility-first styling with custom retro theme
- **Framer Motion** - Smooth animations and transitions
- **Lucide React** - Modern icon library
- **Axios** - HTTP client for API requests

### Backend

- **Node.js** with Express - Server framework
- **Socket.IO** - Real-time WebSocket communication for multiplayer
- **LocalStorage API** - Client-side data persistence

### Development Tools

- **Vite** - Fast build tool and dev server
- **ESLint** - Code linting and formatting
- **Concurrently** - Run multiple commands in parallel

## Project Structure

```
pokemon-battle/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── layout/         # Navigation, footer, layout components
│   │   ├── pokemon/        # Pokemon-specific components
│   │   ├── multiplayer/    # Multiplayer battle components
│   │   └── ui/            # Generic UI components
│   ├── contexts/           # React Context providers
│   │   ├── DifficultyContext.jsx
│   │   ├── FavoritesContext.jsx
│   │   ├── HistoryContext.jsx
│   │   └── TeamsContext.jsx
│   ├── pages/              # Route components
│   │   ├── Battle.jsx      # Single Pokemon battles
│   │   ├── TeamBattle.jsx  # Team vs team battles
│   │   ├── Multiplayer.jsx # Real-time multiplayer
│   │   ├── Pokedex.jsx     # Pokemon browsing
│   │   ├── TeamBuilder.jsx # Team creation
│   │   └── ...
│   ├── services/           # API and business logic
│   │   ├── pokeApi.js      # PokeAPI integration
│   │   ├── battleService.js # Battle mechanics
│   │   └── socketService.js # Real-time communication
│   ├── App.jsx             # Main application component
│   ├── main.jsx            # Application entry point
│   └── index.css           # Global styles and Tailwind
├── server.js               # Express server with Socket.IO
├── index.html              # Main HTML template
└── vite.config.js          # Vite configuration
```

## Installation

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn package manager

### Setup

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd pokemon-battle
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Start the development servers**

   ```bash
   npm start
   ```

   This command runs both the Vite dev server (frontend) and the Express server (backend) concurrently.

   **Alternative**: Run servers separately

   ```bash
   # Terminal 1 - Frontend development server
   npm run dev

   # Terminal 2 - Backend server
   npm run server
   ```

4. **Access the application**
   - Local: `http://localhost:5173`
   - Network: `http://[your-ip]:5173` (for mobile testing)

## Available Scripts

- `npm start` - Run both frontend and backend servers concurrently
- `npm run start-host` - Run servers with network access (for mobile testing)
- `npm run dev` - Start Vite development server only
- `npm run server` - Start Express server only
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build
- `npm run package` - Build both frontend and backend for production

## Game Mechanics

### Battle System

The battle system implements authentic Pokemon mechanics:

- **Damage Calculation**: Based on attack/defense stats, move power, type effectiveness, and STAB
- **Type Effectiveness**: Rock-paper-scissors style type interactions (2x, 0.5x, 0x damage)
- **Speed Priority**: Faster Pokemon attack first (with move priority consideration)
- **Critical Hits**: Random critical hit calculation
- **Status Effects**: Move accuracy and power variations

### AI Behavior

AI opponents adapt based on difficulty:

- **Stat Multipliers**: Higher difficulties boost AI Pokemon stats
- **Move Selection**: Smarter move choices at higher difficulties
- **Level Adjustments**: AI Pokemon may have level advantages

### Multiplayer System

Real-time multiplayer features:

- **Session Management**: Temporary battle sessions with automatic cleanup
- **Reconnection Handling**: Robust reconnection logic for network interruptions
- **Cross-platform**: Works across different devices on the same network

## API Integration

### PokeAPI

The application integrates with the official PokeAPI:

- Pokemon data (stats, types, moves, sprites)
- Move details (power, accuracy, effects)
- Type effectiveness relationships
- Evolution chains and species information

### Local Storage Services

Manages all local data:

- **Teams Service** - Create, update, delete, and manage Pokemon teams
- **Favorites Service** - Add/remove favorite Pokemon with persistence
- **Battle History Service** - Track battle records with statistics
- **Multiplayer Sessions** - Local session management for real-time battles
- **User Settings** - Persistent app preferences and configurations

## Responsive Design

The application adapts to different screen sizes:

- **Mobile-first**: Optimized touch interfaces
- **Orientation Awareness**: Suggests landscape mode for battles
- **Breakpoint System**: Tailored layouts for mobile, tablet, and desktop
- **GameBoy Aesthetic**: Retro styling with modern functionality

## Performance Features

- **Image Optimization**: Pokemon sprites loaded on-demand
- **Lazy Loading**: Components and routes loaded as needed
- **Caching**: API responses cached for better performance
- **Debounced Search**: Optimized Pokemon search functionality
- **Connection Management**: Efficient Socket.IO connection handling

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

**Mobile browsers**: iOS Safari, Chrome Mobile, Samsung Internet

## Acknowledgments

- [PokeAPI](https://pokeapi.co/) - Pokemon data source
- Nintendo/Game Freak - Original Pokemon games and mechanics
- React and Node.js communities - Excellent documentation and tools
