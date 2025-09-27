import { createContext, useState, useEffect, useContext } from 'react';
import { teamsService } from '../services/localStorageService.js';

const TeamsContext = createContext();

export const useTeams = () => useContext(TeamsContext);

export const TeamsProvider = ({ children }) => {
  const [teams, setTeams] = useState(() => {
    return teamsService.getAll();
  });

  // Sync with localStorage whenever teams change
  useEffect(() => {
    // This ensures context state stays in sync with localStorage
    const savedTeams = teamsService.getAll();
    if (JSON.stringify(savedTeams) !== JSON.stringify(teams)) {
      setTeams(savedTeams);
    }
  }, [teams]);

  const createTeam = (name) => {
    try {
      const newTeam = teamsService.create({ name, pokemons: [] });
      setTeams(teamsService.getAll());
      return newTeam.id;
    } catch (error) {
      console.error('Error creating team:', error);
      return null;
    }
  };

  const deleteTeam = (teamId) => {
    try {
      teamsService.delete(teamId);
      setTeams(teamsService.getAll());
      return true;
    } catch (error) {
      console.error('Error deleting team:', error);
      return false;
    }
  };

  const addPokemonToTeam = (teamId, pokemon) => {
    try {
      const team = teamsService.getById(teamId);
      if (!team) return false;

      // Check constraints
      if (team.pokemons.length >= 6) return false;
      if (team.pokemons.some(p => p.id === pokemon.id)) return false;

      const updatedPokemons = [...team.pokemons, pokemon];
      teamsService.update(teamId, { pokemons: updatedPokemons });
      setTeams(teamsService.getAll());
      return true;
    } catch (error) {
      console.error('Error adding Pokemon to team:', error);
      return false;
    }
  };

  const removePokemonFromTeam = (teamId, pokemonId) => {
    try {
      const team = teamsService.getById(teamId);
      if (!team) return false;

      const updatedPokemons = team.pokemons.filter(p => p.id !== pokemonId);
      teamsService.update(teamId, { pokemons: updatedPokemons });
      setTeams(teamsService.getAll());
      return true;
    } catch (error) {
      console.error('Error removing Pokemon from team:', error);
      return false;
    }
  };

  const getTeam = (teamId) => {
    return teamsService.getById(teamId);
  };

  const updateTeam = (teamId, updateData) => {
    try {
      teamsService.update(teamId, updateData);
      setTeams(teamsService.getAll());
      return true;
    } catch (error) {
      console.error('Error updating team:', error);
      return false;
    }
  };

  return (
    <TeamsContext.Provider value={{
      teams,
      createTeam,
      deleteTeam,
      addPokemonToTeam,
      removePokemonFromTeam,
      getTeam,
      updateTeam
    }}>
      {children}
    </TeamsContext.Provider>
  );
};