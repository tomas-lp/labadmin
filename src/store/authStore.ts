import { create } from 'zustand';
import { Session } from '@supabase/supabase-js';
import supabase from '@/utils/supabase';

interface AuthState {
  session: Session | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => {
  // Initialize session state
  const initializeSession = async () => {
    const { data } = await supabase.auth.getSession();
    set({ session: data.session });
  };

  // Subscribe to auth state changes
  supabase.auth.onAuthStateChange((_event, session) => {
    set({ session });
  });

  // Call initializeSession when the store is created
  initializeSession();

  return {
    session: null,

    login: async (email, password) => {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        throw new Error(error.message);
      }
      set({ session: data.session });
    },

    logout: async () => {
      const { error } = await supabase.auth.signOut();
      if (error) {
        throw new Error(error.message);
      }
      set({ session: null });
    },
  };
});