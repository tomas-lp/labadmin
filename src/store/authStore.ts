import { create } from 'zustand';
import { Session } from '@supabase/supabase-js';
import supabase from '@/utils/supabase';
import { User } from '@/types/user';
import { getUserData } from '@/services/usersService';

interface AuthState {
  session: Session | null;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => {
  
  const updateUserData = async (session: Session) => {
    const userData = await getUserData(session?.user?.id as string);
    set({ user: userData });
  }
  
  // Initialize session state
  const initializeSession = async () => {
    const { data } = await supabase.auth.getSession();
    set({ session: data.session });
    
    if (data.session) {
      updateUserData(data.session);
    }
  };

  // Subscribe to auth state changes
  supabase.auth.onAuthStateChange((_event, session) => {
    set({ session });

    if (session) {
      updateUserData(session);
    }
  });

  // Call initializeSession when the store is created
  initializeSession();

  return {
    session: null,
    user: null,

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