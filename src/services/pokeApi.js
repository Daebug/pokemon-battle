import axios from 'axios';
import {
  multiplayerSessionsService,
  battleHistoryService
} from './localStorageService.js';

const BASE_URL = 'https://pokeapi.co/api/v2';

// Create axios instance for PokeAPI
const pokeApi = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

// PokeAPI functions
export const getPokemonList = async (limit = 20, offset = 0) => {
  try {
    const response = await pokeApi.get(`/pokemon`, {
      params: { limit, offset }
    });
    
    // Fetch details for each Pokemon in the list
    const pokemonDetails = await Promise.all(
      response.data.results.map(async (pokemon) => {
        const details = await getPokemonByNameOrId(pokemon.name);
        return details;
      })
    );
    
    return {
      results: pokemonDetails,
      count: response.data.count,
      next: response.data.next,
      previous: response.data.previous,
    };
  } catch (error) {
    console.error('Error fetching Pokemon list:', error);
    throw error;
  }
};

export const getPokemonByNameOrId = async (nameOrId) => {
  try {
    const response = await pokeApi.get(`/pokemon/${nameOrId}`);
    
    // Get species data for additional info
    const speciesResponse = await pokeApi.get(response.data.species.url);
    
    // Format the response
    return {
      id: response.data.id,
      name: response.data.name,
      height: response.data.height,
      weight: response.data.weight,
      types: response.data.types.map(type => ({
        name: type.type.name,
        url: type.type.url
      })),
      abilities: response.data.abilities.map(ability => ({
        name: ability.ability.name,
        url: ability.ability.url,
        is_hidden: ability.is_hidden
      })),
      stats: response.data.stats.map(stat => ({
        name: stat.stat.name,
        base_value: stat.base_stat
      })),
      sprites: {
        front_default: response.data.sprites.front_default,
        front_shiny: response.data.sprites.front_shiny,
        back_default: response.data.sprites.back_default,
        back_shiny: response.data.sprites.back_shiny,
        official_artwork: response.data.sprites.other['official-artwork'].front_default,
      },
      moves: response.data.moves.slice(0, 4).map(move => ({
        name: move.move.name,
        url: move.move.url
      })),
      species: {
        name: speciesResponse.data.name,
        color: speciesResponse.data.color.name,
        generation: speciesResponse.data.generation.name,
        flavor_text: speciesResponse.data.flavor_text_entries
          .find(entry => entry.language.name === 'en')?.flavor_text || '',
        evolution_chain_url: speciesResponse.data.evolution_chain.url
      }
    };
  } catch (error) {
    console.error(`Error fetching Pokemon ${nameOrId}:`, error);
    throw error;
  }
};

// Updated searchPokemon function to always query API
export const searchPokemon = async (query, limit = 20, offset = 0) => {
  try {
    if (!query) {
      return getPokemonList(limit, offset);
    }

    // For direct API searching
    const lowerQuery = query.toLowerCase();
    
    // Try direct fetch first if it looks like an ID or exact name
    if (!isNaN(query) || query.length > 3) {
      try {
        const directPokemon = await getPokemonByNameOrId(lowerQuery);
        return [directPokemon]; // Return as array for consistency
      } catch (error) {
        // If direct fetch fails, continue with general search
        console.log("Direct fetch failed, continuing with search");
      }
    }

    // For more general searches, fetch a larger batch to search through
    // but always from the API, not local filtering
    const response = await pokeApi.get('/pokemon', {
      params: { limit: 100, offset } // Get 100 at a time for better search results
    });
    
    // Filter on the server response data
    const filtered = response.data.results.filter(pokemon => 
      pokemon.name.toLowerCase().includes(lowerQuery)
    ).slice(0, limit); // Limit results
    
    // Get full details for matches
    const pokemonDetails = await Promise.all(
      filtered.map(async pokemon => {
        return await getPokemonByNameOrId(pokemon.name);
      })
    );
    
    return pokemonDetails;
  } catch (error) {
    console.error('Error searching Pokemon:', error);
    throw error;
  }
};


// Improved getPokemonByType function
export const getPokemonByType = async (type, limit = 20, offset = 0) => {
  try {
    if (!type || type === 'all') {
      // If no type specified or 'all' selected, return regular pokemon list
      return await getPokemonList(limit, offset);
    }
    
    // Get all pokemon of this type from the type endpoint
    const typeResponse = await pokeApi.get(`/type/${type}`);
    
    // Calculate pagination for the type-filtered results
    const totalCount = typeResponse.data.pokemon.length;
    const paginatedPokemon = typeResponse.data.pokemon
      .slice(offset, offset + limit)
      .map(entry => entry.pokemon);
    
    // Get details for each pokemon
    const pokemonDetails = await Promise.all(
      paginatedPokemon.map(async pokemon => {
        return await getPokemonByNameOrId(pokemon.name);
      })
    );
    
    return {
      results: pokemonDetails,
      count: totalCount,
      next: offset + limit < totalCount ? true : null,
      previous: offset > 0 ? true : null
    };
  } catch (error) {
    console.error(`Error fetching Pokemon by type ${type}:`, error);
    throw error;
  }
};
// Updated searchAndFilterPokemon function to improve API querying
export const searchAndFilterPokemon = async (query = '', type = '', limit = 20, offset = 0) => {
  try {
    // Case 1: No search query and no type filter (or type=all)
    if ((!query || query === '') && (!type || type === 'all')) {
      return await getPokemonList(limit, offset);
    }
    
    // Case 2: Type filter only
    if ((!query || query === '') && type && type !== 'all') {
      return await getPokemonByType(type, limit, offset);
    }
    
    // Case 3: Search query only
    if (query && (!type || type === 'all')) {
      const results = await searchPokemon(query, limit * 2, offset); // Get more results for pagination
      
      return {
        results: results.slice(0, limit),
        count: results.length,
        next: offset + limit < results.length ? true : null,
        previous: offset > 0 ? true : null
      };
    }
    
    // Case 4: Both search query and type filter
    // First search by query
    const searchResults = await searchPokemon(query, 100); // Get more to filter
    
    // Then filter by type - this filtering happens client-side
    // since the PokeAPI doesn't support combined search and type filtering
    const filteredByType = searchResults.filter(pokemon => 
      pokemon.types.some(t => t.name.toLowerCase() === type.toLowerCase())
    );
    
    return {
      results: filteredByType.slice(offset, offset + limit),
      count: filteredByType.length,
      next: offset + limit < filteredByType.length ? true : null,
      previous: offset > 0 ? true : null
    };
  } catch (error) {
    console.error('Error searching and filtering Pokemon:', error);
    throw error;
  }
};


export const getMoveDetails = async (moveNameOrUrl) => {
  try {
    const url = typeof moveNameOrUrl === 'string' && moveNameOrUrl.startsWith('http') 
      ? moveNameOrUrl 
      : `${BASE_URL}/move/${moveNameOrUrl}`;
    
    const response = await axios.get(url);
    
    return {
      id: response.data.id,
      name: response.data.name,
      accuracy: response.data.accuracy,
      power: response.data.power,
      pp: response.data.pp,
      type: response.data.type.name,
      damage_class: response.data.damage_class.name,
      effect: response.data.effect_entries.find(entry => entry.language.name === 'en')?.effect || '',
      short_effect: response.data.effect_entries.find(entry => entry.language.name === 'en')?.short_effect || '',
    };
  } catch (error) {
    console.error(`Error fetching move details for ${moveNameOrUrl}:`, error);
    throw error;
  }
};

export const getEvolutionChain = async (evolutionChainUrl) => {
  try {
    const response = await axios.get(evolutionChainUrl);
    
    // Process evolution chain
    const processEvolutionChain = (chain) => {
      const evolutions = [];
      
      const current = {
        species_name: chain.species.name,
        min_level: null,
        trigger_name: null,
        item: null,
      };
      
      if (chain.evolves_to && chain.evolves_to.length > 0) {
        for (const evolution of chain.evolves_to) {
          const evolutionDetails = evolution.evolution_details[0] || {};
          
          evolutions.push({
            species_name: current.species_name,
            evolves_to: evolution.species.name,
            min_level: evolutionDetails.min_level,
            trigger_name: evolutionDetails.trigger?.name,
            item: evolutionDetails.item?.name,
          });
          
          // Process next level of evolution
          if (evolution.evolves_to && evolution.evolves_to.length > 0) {
            for (const nestedEvolution of evolution.evolves_to) {
              const nestedDetails = nestedEvolution.evolution_details[0] || {};
              
              evolutions.push({
                species_name: evolution.species.name,
                evolves_to: nestedEvolution.species.name,
                min_level: nestedDetails.min_level,
                trigger_name: nestedDetails.trigger?.name,
                item: nestedDetails.item?.name,
              });
            }
          }
        }
      }
      
      return evolutions;
    };
    
    return processEvolutionChain(response.data.chain);
  } catch (error) {
    console.error(`Error fetching evolution chain:`, error);
    throw error;
  }
};

export const getTypeEffectiveness = async (type) => {
  try {
    const response = await pokeApi.get(`/type/${type}`);
    
    return {
      double_damage_to: response.data.damage_relations.double_damage_to.map(t => t.name),
      half_damage_to: response.data.damage_relations.half_damage_to.map(t => t.name),
      no_damage_to: response.data.damage_relations.no_damage_to.map(t => t.name),
      double_damage_from: response.data.damage_relations.double_damage_from.map(t => t.name),
      half_damage_from: response.data.damage_relations.half_damage_from.map(t => t.name),
      no_damage_from: response.data.damage_relations.no_damage_from.map(t => t.name),
    };
  } catch (error) {
    console.error(`Error fetching type effectiveness for ${type}:`, error);
    throw error;
  }
};

// Local storage functions (replacing JSON Server)
export const saveMultiplayerSession = async (sessionData) => {
  try {
    const session = multiplayerSessionsService.create(sessionData);
    return session;
  } catch (error) {
    console.error('Error saving multiplayer session:', error);
    throw error;
  }
};

export const getMultiplayerSession = async (sessionId) => {
  try {
    const session = multiplayerSessionsService.getById(sessionId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }
    return session;
  } catch (error) {
    console.error(`Error fetching multiplayer session ${sessionId}:`, error);
    throw error;
  }
};

export const updateMultiplayerSession = async (sessionId, updateData) => {
  try {
    const session = multiplayerSessionsService.update(sessionId, updateData);
    return session;
  } catch (error) {
    console.error(`Error updating multiplayer session ${sessionId}:`, error);
    throw error;
  }
};

// Battle history functions
export const saveBattleHistory = async (battleData) => {
  try {
    const record = battleHistoryService.add(battleData);
    return record;
  } catch (error) {
    console.error('Error saving battle history:', error);
    throw error;
  }
};

export const getBattleHistory = async () => {
  try {
    return battleHistoryService.getAll();
  } catch (error) {
    console.error('Error fetching battle history:', error);
    throw error;
  }
};