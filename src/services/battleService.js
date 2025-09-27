import { getTypeEffectiveness, getMoveDetails } from './pokeApi';

// Calculate damage for a move with difficulty adjustments
export const calculateDamage = async (attacker, defender, move, difficultyAdjusters = null) => {
  try {
    // Get move details if only move name is provided
    const moveDetails = typeof move === 'string' 
      ? await getMoveDetails(move) 
      : move;
    
    // If move has no power, it deals no damage
    if (!moveDetails.power) return 0;
    
    // Get type effectiveness
    const effectiveness = await getTypeEffectiveness(moveDetails.type);
    
    // Calculate effectiveness multiplier
    let effectivenessMultiplier = 1;
    
    // Check if any defender types are immune
    if (defender.types.some(type => 
      effectiveness.no_damage_to.includes(type.name.toLowerCase())
    )) {
      return 0; // No damage if defender is immune
    }
    
    // Check for double damage
    if (defender.types.some(type => 
      effectiveness.double_damage_to.includes(type.name.toLowerCase())
    )) {
      effectivenessMultiplier *= 2;
    }
    
    // Check for half damage
    if (defender.types.some(type => 
      effectiveness.half_damage_to.includes(type.name.toLowerCase())
    )) {
      effectivenessMultiplier *= 0.5;
    }
    
    // Get attacker's relevant attack stat
    let attackStat = moveDetails.damage_class === 'physical' 
      ? attacker.stats.find(stat => stat.name === 'attack')?.base_value || 0
      : attacker.stats.find(stat => stat.name === 'special-attack')?.base_value || 0;
    
    // Get defender's relevant defense stat
    let defenseStat = moveDetails.damage_class === 'physical'
      ? defender.stats.find(stat => stat.name === 'defense')?.base_value || 0
      : defender.stats.find(stat => stat.name === 'special-defense')?.base_value || 0;
    
    // Apply difficulty stat multipliers if provided (only for AI opponent)
    if (difficultyAdjusters) {
      // Assuming we're calculating damage for player's attack on opponent
      // or opponent's attack on player, adjust stats accordingly
      if (attacker.isOpponent) {
        attackStat = Math.floor(attackStat * difficultyAdjusters.statMultiplier);
      } else if (defender.isOpponent) {
        defenseStat = Math.floor(defenseStat * difficultyAdjusters.statMultiplier);
      }
    }
    
    // Calculate base damage using simplified formula
    // Formula: ((2 * level / 5 + 2) * power * attack / defense / 50) + 2
    const playerLevel = 50; // Base level for player
    
    // Determine level based on difficulty adjusters
    let level = playerLevel;
    if (difficultyAdjusters && attacker.isOpponent) {
      level = playerLevel + difficultyAdjusters.levelAdjustment;
    }
    
    let damage = ((2 * level / 5 + 2) * moveDetails.power * attackStat / defenseStat / 50) + 2;
    
    // Apply effectiveness multiplier
    damage *= effectivenessMultiplier;
    
    // Apply STAB (Same Type Attack Bonus) if attacker's type matches move type
    if (attacker.types.some(type => type.name.toLowerCase() === moveDetails.type.toLowerCase())) {
      damage *= 1.5;
    }
    
    // Apply random factor (85-100%)
    const randomFactor = 0.85 + Math.random() * 0.15;
    damage *= randomFactor;
    
    // Return final damage as an integer
    return Math.floor(damage);
  } catch (error) {
    console.error('Error calculating damage:', error);
    return 0;
  }
};
// Determine which Pokemon goes first
export const determineFirstAttacker = (pokemon1, pokemon2) => {
  const speed1 = pokemon1.stats.find(stat => stat.name === 'speed')?.base_value || 0;
  const speed2 = pokemon2.stats.find(stat => stat.name === 'speed')?.base_value || 0;
  
  // If speeds are equal, pick randomly
  if (speed1 === speed2) {
    return Math.random() < 0.5 ? pokemon1 : pokemon2;
  }
  
  // Otherwise, faster Pokemon goes first
  return speed1 > speed2 ? pokemon1 : pokemon2;
};

// Execute a battle turn
export const executeTurn = async (attacker, defender, attackerMove, defenderMove, difficultyAdjusters = null) => {
  try {
    const attackerMoveDetails = await getMoveDetails(attackerMove);
    const defenderMoveDetails = await getMoveDetails(defenderMove);
    
    // Determine who goes first based on speed and move priority
    let attackerSpeed = attacker.stats.find(stat => stat.name === 'speed')?.base_value || 0;
    let defenderSpeed = defender.stats.find(stat => stat.name === 'speed')?.base_value || 0;
    
    // Apply difficulty adjustments to speed if applicable
    if (difficultyAdjusters) {
      if (attacker.isOpponent) {
        attackerSpeed = Math.floor(attackerSpeed * difficultyAdjusters.statMultiplier);
      } else if (defender.isOpponent) {
        defenderSpeed = Math.floor(defenderSpeed * difficultyAdjusters.statMultiplier);
      }
    }
    
    // Check if any Pokemon faints during the turn
    let attackerFaints = false;
    let defenderFaints = false;
    
    // Store damage and battle log
    const battleLog = [];
    let attackerDamage = 0;
    let defenderDamage = 0;
    
    // Determine turn order
    const attackerFirst = attackerSpeed >= defenderSpeed;
    
    if (attackerFirst) {
      // Attacker goes first
      attackerDamage = await calculateDamage(attacker, defender, attackerMoveDetails, difficultyAdjusters);
      
      // Log the attack
      battleLog.push({
        attacker: attacker.name,
        defender: defender.name,
        move: attackerMoveDetails.name,
        damage: attackerDamage,
        effectiveness: getEffectivenessText(attackerDamage),
      });
      
      // Check if defender faints
      const defenderHP = defender.stats.find(stat => stat.name === 'hp')?.base_value || 0;
      if (attackerDamage >= defenderHP) {
        defenderFaints = true;
        battleLog.push({
          message: `${defender.name} fainted!`
        });
      }
      
      // If defender doesn't faint, they attack back
      if (!defenderFaints) {
        defenderDamage = await calculateDamage(defender, attacker, defenderMoveDetails, difficultyAdjusters);
        
        // Log the counterattack
        battleLog.push({
          attacker: defender.name,
          defender: attacker.name,
          move: defenderMoveDetails.name,
          damage: defenderDamage,
          effectiveness: getEffectivenessText(defenderDamage),
        });
        
        // Check if attacker faints
        const attackerHP = attacker.stats.find(stat => stat.name === 'hp')?.base_value || 0;
        if (defenderDamage >= attackerHP) {
          attackerFaints = true;
          battleLog.push({
            message: `${attacker.name} fainted!`
          });
        }
      }
    } else {
      // Defender goes first
      defenderDamage = await calculateDamage(defender, attacker, defenderMoveDetails, difficultyAdjusters);
      
      // Log the attack
      battleLog.push({
        attacker: defender.name,
        defender: attacker.name,
        move: defenderMoveDetails.name,
        damage: defenderDamage,
        effectiveness: getEffectivenessText(defenderDamage),
      });
      
      // Check if attacker faints
      const attackerHP = attacker.stats.find(stat => stat.name === 'hp')?.base_value || 0;
      if (defenderDamage >= attackerHP) {
        attackerFaints = true;
        battleLog.push({
          message: `${attacker.name} fainted!`
        });
      }
      
      // If attacker doesn't faint, they attack back
      if (!attackerFaints) {
        attackerDamage = await calculateDamage(attacker, defender, attackerMoveDetails, difficultyAdjusters);
        
        // Log the counterattack
        battleLog.push({
          attacker: attacker.name,
          defender: defender.name,
          move: attackerMoveDetails.name,
          damage: attackerDamage,
          effectiveness: getEffectivenessText(attackerDamage),
        });
        
        // Check if defender faints
        const defenderHP = defender.stats.find(stat => stat.name === 'hp')?.base_value || 0;
        if (attackerDamage >= defenderHP) {
          defenderFaints = true;
          battleLog.push({
            message: `${defender.name} fainted!`
          });
        }
      }
    }
    
    return {
      battleLog,
      attackerDamage,
      defenderDamage,
      attackerFaints,
      defenderFaints,
    };
  } catch (error) {
    console.error('Error executing turn:', error);
    return {
      battleLog: [{
        message: 'An error occurred during battle.'
      }],
      attackerDamage: 0,
      defenderDamage: 0,
      attackerFaints: false,
      defenderFaints: false,
    };
  }
};

// Select AI move based on difficulty
export const selectAIMove = async (aiPokemon, playerPokemon, difficultyAdjusters = null) => {
  const aiIntelligence = difficultyAdjusters ? difficultyAdjusters.aiIntelligence : 'basic';
  const moves = aiPokemon.moves;
  
  // If no moves available, return null
  if (!moves || moves.length === 0) return null;
  
  switch (aiIntelligence) {
    case 'random':
      // Just pick a random move
      return moves[Math.floor(Math.random() * moves.length)];
      
    case 'basic':
      // Basic type advantage awareness (50% chance to pick a good move, 50% random)
      if (Math.random() < 0.5) {
        // Try to find a move that's super effective
        for (const move of moves) {
          const moveDetails = await getMoveDetails(move.name);
          if (!moveDetails.power) continue; // Skip status moves
          
          const effectiveness = await getTypeEffectiveness(moveDetails.type);
          const isSuperEffective = playerPokemon.types.some(type => 
            effectiveness.double_damage_to.includes(type.name.toLowerCase())
          );
          
          if (isSuperEffective) return move;
        }
      }
      // Fall back to random
      return moves[Math.floor(Math.random() * moves.length)];
      
    case 'smart':
      // Smart move selection (80% chance to pick the best move)
      if (Math.random() < 0.8) {
        // Calculate damage for all moves and pick the one with highest potential damage
        let bestMove = null;
        let highestDamage = 0;
        
        for (const move of moves) {
          try {
            const damage = await calculateDamage(aiPokemon, playerPokemon, move.name, difficultyAdjusters);
            if (damage > highestDamage) {
              highestDamage = damage;
              bestMove = move;
            }
          } catch (error) {
            console.error(`Error calculating damage for move ${move.name}:`, error);
          }
        }
        
        if (bestMove) return bestMove;
      }
      // Fall back to random
      return moves[Math.floor(Math.random() * moves.length)];
      
    case 'strategic':
      // Strategic decision making (95% chance to pick the best move)
      if (Math.random() < 0.95) {
        // Consider both damage and STAB bonus
        let bestMove = null;
        let bestScore = 0;
        
        for (const move of moves) {
          try {
            const moveDetails = await getMoveDetails(move.name);
            if (!moveDetails.power) continue; // Skip status moves
            
            // Calculate base damage
            const damage = await calculateDamage(aiPokemon, playerPokemon, moveDetails, difficultyAdjusters);
            
            // Consider STAB bonus in score
            const hasStab = aiPokemon.types.some(type => 
              type.name.toLowerCase() === moveDetails.type.toLowerCase()
            );
            
            // Calculate a score based on damage and other factors
            let score = damage;
            if (hasStab) score *= 1.2; // Slightly favor STAB moves
            
            if (score > bestScore) {
              bestScore = score;
              bestMove = move;
            }
          } catch (error) {
            console.error(`Error evaluating move ${move.name}:`, error);
          }
        }
        
        if (bestMove) return bestMove;
      }
      // Fall back to random
      return moves[Math.floor(Math.random() * moves.length)];
      
    default:
      // Default to random selection
      return moves[Math.floor(Math.random() * moves.length)];
  }
};


// Get text description of move effectiveness
const getEffectivenessText = (damage) => {
  if (damage === 0) return "It had no effect...";
  if (damage < 10) return "It's not very effective...";
  if (damage > 40) return "It's super effective!";
  return "";
};

// Execute a full battle simulation
export const simulateBattle = async (playerTeam, opponentTeam, difficultyAdjusters = null) => {
  try {
    const battleLog = [];
    const result = {
      winner: null,
      turns: 0,
      log: [],
    };
    
    // Clone teams to avoid modifying originals
    let currentPlayerPokemon = { ...playerTeam[0] };
    let currentOpponentPokemon = { ...opponentTeam[0] };
    
    // Mark opponent Pokemon for difficulty adjustments
    currentOpponentPokemon.isOpponent = true;
    
    let playerTeamIdx = 0;
    let opponentTeamIdx = 0;
    
    let playerTeamDefeated = false;
    let opponentTeamDefeated = false;
    
    // Battle until one team is defeated
    while (!playerTeamDefeated && !opponentTeamDefeated) {
      result.turns++;
      
      // Skip turn if max turns reached (to prevent infinite loops)
      if (result.turns > 100) {
        battleLog.push({
          message: "The battle went on too long and ended in a draw."
        });
        break;
      }
      
      // Get player's random move
      const playerMove = currentPlayerPokemon.moves[Math.floor(Math.random() * currentPlayerPokemon.moves.length)];
      
      // Select opponent's move based on difficulty
      const opponentMove = await selectAIMove(currentOpponentPokemon, currentPlayerPokemon, difficultyAdjusters);
      
      // Execute the turn
      const turnResult = await executeTurn(
        currentPlayerPokemon,
        currentOpponentPokemon,
        playerMove.name,
        opponentMove.name,
        difficultyAdjusters
      );
      
      // Add turn log to battle log
      battleLog.push(...turnResult.battleLog);
      
      // Process fainted Pokemon
      if (turnResult.defenderFaints) {
        // Opponent Pokemon fainted
        opponentTeamIdx++;
        
        // Check if opponent has more Pokemon
        if (opponentTeamIdx < opponentTeam.length) {
          currentOpponentPokemon = { ...opponentTeam[opponentTeamIdx], isOpponent: true };
          battleLog.push({
            message: `Opponent sent out ${currentOpponentPokemon.name}!`
          });
        } else {
          opponentTeamDefeated = true;
          battleLog.push({
            message: "All opponent's Pokémon have fainted!"
          });
        }
      }
      
      if (turnResult.attackerFaints) {
        // Player Pokemon fainted
        playerTeamIdx++;
        
        // Check if player has more Pokemon
        if (playerTeamIdx < playerTeam.length) {
          currentPlayerPokemon = { ...playerTeam[playerTeamIdx] };
          battleLog.push({
            message: `You sent out ${currentPlayerPokemon.name}!`
          });
        } else {
          playerTeamDefeated = true;
          battleLog.push({
            message: "All your Pokémon have fainted!"
          });
        }
      }
    }
    
    // Determine winner
    if (playerTeamDefeated && opponentTeamDefeated) {
      result.winner = 'draw';
    } else if (playerTeamDefeated) {
      result.winner = 'opponent';
    } else if (opponentTeamDefeated) {
      result.winner = 'player';
    } else {
      result.winner = 'draw'; // Default to draw if something unexpected happens
    }
    
    result.log = battleLog;
    return result;
  } catch (error) {
    console.error('Error simulating battle:', error);
    return {
      winner: 'error',
      turns: 0,
      log: [{
        message: 'An error occurred during battle simulation.'
      }]
    };
  }
};