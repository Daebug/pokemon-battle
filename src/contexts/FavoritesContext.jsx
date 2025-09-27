import { createContext, useState, useEffect, useContext } from 'react';
import { favoritesService } from '../services/localStorageService.js';

const FavoritesContext = createContext();

export const useFavorites = () => useContext(FavoritesContext);

export const FavoritesProvider = ({ children }) => {
  const [favorites, setFavorites] = useState(() => {
    return favoritesService.getAll();
  });

  // Sync with localStorage
  useEffect(() => {
    const savedFavorites = favoritesService.getAll();
    if (JSON.stringify(savedFavorites) !== JSON.stringify(favorites)) {
      setFavorites(savedFavorites);
    }
  }, [favorites]);

  const addFavorite = (pokemon) => {
    try {
      favoritesService.add(pokemon);
      setFavorites(favoritesService.getAll());
      return true;
    } catch (error) {
      console.error('Error adding favorite:', error);
      return false;
    }
  };

  const removeFavorite = (pokemonId) => {
    try {
      favoritesService.remove(pokemonId);
      setFavorites(favoritesService.getAll());
      return true;
    } catch (error) {
      console.error('Error removing favorite:', error);
      return false;
    }
  };

  const isFavorite = (pokemonId) => {
    return favoritesService.isFavorite(pokemonId);
  };

  const clearFavorites = () => {
    try {
      favoritesService.clear();
      setFavorites([]);
      return true;
    } catch (error) {
      console.error('Error clearing favorites:', error);
      return false;
    }
  };

  return (
    <FavoritesContext.Provider value={{
      favorites,
      addFavorite,
      removeFavorite,
      isFavorite,
      clearFavorites
    }}>
      {children}
    </FavoritesContext.Provider>
  );
};