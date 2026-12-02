import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authService } from '../services/authService';
import { apiErrorMessage } from '../utils/apiErrors';
import useLangStore from './useLangStore';

const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      
      login: async (credentials) => {
        set({ isLoading: true, error: null });
        try {
          const data = await authService.login(credentials);
          set({ user: data.data, isAuthenticated: true, isLoading: false });
          return true;
        } catch (error) {
          set({ error: apiErrorMessage(error, useLangStore.getState().language, 'Login failed'), isLoading: false });
          return false;
        }
      },

      logout: async () => {
        set({ isLoading: true });
        try {
          await authService.logout();
          set({ user: null, isAuthenticated: false, isLoading: false, error: null });
        } catch {
          set({ user: null, isAuthenticated: false, isLoading: false, error: null });
        }
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated
      })
    }
  )
);

export default useAuthStore;
