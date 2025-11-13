import { create } from 'zustand';
import { getCurrentUser, loginUser, logoutUser, registerUser } from '../lib/auth';
import { supabase } from '../lib/supabase';
import { User } from '../types';

interface AuthStore {
  user: User | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  
  // Actions
  initializeAuth: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, role?: 'student' | 'admin') => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  loading: false,
  error: null,
  isAuthenticated: false,

  initializeAuth: async () => {
    console.log('AuthStore: Initializing auth...');
    set({ loading: true });
    try {
      const { user, error } = await getCurrentUser();
      console.log('AuthStore: getCurrentUser result:', { user: user?.id, error });
      if (error) {
        // Auth session missing is expected when user is not logged in
        if (error.includes('Auth session missing')) {
          console.log('AuthStore: No active session - user not logged in');
          set({ user: null, isAuthenticated: false, error: null, loading: false });
        } else {
          set({ user: null, isAuthenticated: false, error, loading: false });
        }
      } else if (user) {
        set({ user, isAuthenticated: true, error: null, loading: false });
      } else {
        set({ user: null, isAuthenticated: false, error: null, loading: false });
      }
    } catch (err: any) {
      console.log('AuthStore: Error during initialization:', err);
      set({ user: null, isAuthenticated: false, error: null, loading: false });
    }

    // Set up auth state change listener
    console.log('AuthStore: Setting up auth state change listener');
    supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('AuthStore: Auth state changed:', event, session?.user?.id);
      
      if (event === 'SIGNED_IN' && session?.user) {
        try {
          const { user, error } = await getCurrentUser();
          console.log('AuthStore: SIGNED_IN - getCurrentUser result:', { user: user?.id, error });
          if (error) {
            set({ user: null, isAuthenticated: false, error, loading: false });
          } else if (user) {
            set({ user, isAuthenticated: true, error: null, loading: false });
          }
        } catch (err: any) {
          console.log('AuthStore: Error during SIGNED_IN:', err);
          set({ user: null, isAuthenticated: false, error: err.message, loading: false });
        }
      } else if (event === 'SIGNED_OUT') {
        console.log('AuthStore: User signed out');
        set({ user: null, isAuthenticated: false, error: null, loading: false });
      }
    });
  },

  login: async (email: string, password: string) => {
    set({ loading: true, error: null });
    try {
      const result = await loginUser(email, password);
      if (result.error) {
        set({ user: null, isAuthenticated: false, error: result.error, loading: false });
      } else if (result.user) {
        set({ user: result.user, isAuthenticated: true, error: null, loading: false });
      } else {
        set({ user: null, isAuthenticated: false, error: null, loading: false });
      }
    } catch (err: any) {
      set({ user: null, isAuthenticated: false, error: err.message, loading: false });
    }
  },

  register: async (email: string, password: string, role: 'student' | 'admin' = 'student') => {
    set({ loading: true, error: null });
    try {
      const result = await registerUser(email, password, role);
      if (result.error) {
        set({ user: null, isAuthenticated: false, error: result.error, loading: false });
      } else {
        // Registration successful - but do NOT authenticate the user
        // User must explicitly login after registration
        set({ user: null, isAuthenticated: false, error: null, loading: false });
      }
    } catch (err: any) {
      set({ user: null, isAuthenticated: false, error: err.message, loading: false });
    }
  },

  logout: async () => {
    set({ loading: true, error: null });
    try {
      const result = await logoutUser();
      if (result.error) {
        set({ user: null, isAuthenticated: false, error: result.error, loading: false });
      } else {
        set({ user: null, isAuthenticated: false, error: null, loading: false });
      }
    } catch (err: any) {
      set({ user: null, isAuthenticated: false, error: err.message, loading: false });
    }
  },

  clearError: () => set({ error: null }),
}));
