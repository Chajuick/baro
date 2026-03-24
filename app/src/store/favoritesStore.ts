import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { FavoriteContact } from '@shared/types/Contact';

type FavoritesState = {
  favorites: FavoriteContact[];
  addFavorite: (contact: FavoriteContact) => void;
  removeFavorite: (id: string) => void;
  reorder: (ordered: FavoriteContact[]) => void;
};

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set) => ({
      favorites: [],
      addFavorite: (contact) =>
        set((s) => ({ favorites: [...s.favorites, contact] })),
      removeFavorite: (id) =>
        set((s) => ({ favorites: s.favorites.filter((f) => f.id !== id) })),
      reorder: (ordered) => set({ favorites: ordered }),
    }),
    {
      name: 'favorites-storage',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
