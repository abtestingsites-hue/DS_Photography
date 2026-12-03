import { create } from 'zustand';
import type { Profile } from '../types/database';

interface AuthState {
  currentUser: Profile | null;
  isAuthenticated: boolean;
  setCurrentUser: (user: Profile | null) => void;
  loginAs: (role: 'SUPER_ADMIN' | 'ADMIN' | 'CLIENT' | 'PHOTOGRAPHER' | 'EDITOR') => void;
  loginWithProfile: (profile: Profile) => void;
  logout: () => void;
}

const DEMO_PROFILES: Record<string, Profile> = {
  SUPER_ADMIN: {
    id: 'a0000000-0000-0000-0000-000000000001',
    full_name: 'Ganesh Sharma',
    email: 'admin@dsphotography.com',
    role: 'SUPER_ADMIN',
    title: 'Founder & Creative Director',
    phone: '99426 19744',
    avatar: '/images/about/founder.jpeg'
  },
  CLIENT: {
    id: 'a0000000-0000-0000-0000-000000000002',
    full_name: 'Radhika & Vikram Singhania',
    email: 'client@singhania.com',
    role: 'CLIENT',
    title: 'Patron',
    phone: '+91 98765 43210',
    avatar: '/images/gallery/g6.jpg'
  },
  PHOTOGRAPHER: {
    id: 'a0000000-0000-0000-0000-000000000003',
    full_name: 'Arjun K.',
    email: 'photographer@dsphotography.com',
    role: 'PHOTOGRAPHER',
    title: 'Principal Lead Photographer',
    phone: '99426 19745',
    avatar: '/images/services/portrait.jpg'
  },
  EDITOR: {
    id: 'a0000000-0000-0000-0000-000000000004',
    full_name: 'Priya Sundaram',
    email: 'editor@dsphotography.com',
    role: 'EDITOR',
    title: 'Senior Colorist & Album Designer',
    phone: '99426 19746',
    avatar: '/images/about/founder.jpeg'
  }
};

const getInitialUser = (): Profile | null => {
  try {
    const saved = localStorage.getItem('ds_auth_user');
    if (saved) return JSON.parse(saved);
  } catch (e) {}
  return null;
};

const initialUser = getInitialUser();

export const useAuthStore = create<AuthState>((set) => ({
  currentUser: initialUser,
  isAuthenticated: !!initialUser,
  setCurrentUser: (user) => {
    if (user) {
      localStorage.setItem('ds_auth_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('ds_auth_user');
    }
    set({ currentUser: user, isAuthenticated: !!user });
  },
  loginAs: (role) => {
    const user = DEMO_PROFILES[role] || DEMO_PROFILES.SUPER_ADMIN;
    localStorage.setItem('ds_auth_user', JSON.stringify(user));
    set({ currentUser: user, isAuthenticated: true });
  },
  loginWithProfile: (profile) => {
    localStorage.setItem('ds_auth_user', JSON.stringify(profile));
    set({ currentUser: profile, isAuthenticated: true });
  },
  logout: () => {
    localStorage.removeItem('ds_auth_user');
    set({ currentUser: null, isAuthenticated: false });
  }
}));
