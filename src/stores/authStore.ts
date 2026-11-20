import { create } from 'zustand';
import type { Profile } from '../types/database';

interface AuthState {
  currentUser: Profile | null;
  setCurrentUser: (user: Profile | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  currentUser: {
    id: 'a0000000-0000-0000-0000-000000000002',
    full_name: 'Radhika & Vikram Singhania',
    email: 'client@singhania.com',
    role: 'CLIENT',
    title: 'Patron',
    phone: '+91 98765 43210',
    avatar: './public/images/gallery/g6.jpg'
  },
  setCurrentUser: (user) => set({ currentUser: user }),
  logout: () => set({ currentUser: null })
}));
