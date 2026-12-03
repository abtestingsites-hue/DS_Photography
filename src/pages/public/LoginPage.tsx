import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { dsApi } from '../../services/api';
import { Lock, User, Shield, ArrowLeft } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginAs, loginWithProfile } = useAuthStore();
  const [selectedRole, setSelectedRole] = useState<'CLIENT' | 'SUPER_ADMIN' | 'PHOTOGRAPHER' | 'EDITOR'>('CLIENT');
  const [email, setEmail] = useState('client@singhania.com');
  const [password, setPassword] = useState('••••••••');
  const [authError, setAuthError] = useState<string | null>(null);

  const fromPath = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;

  const handleRoleSelect = (role: 'CLIENT' | 'SUPER_ADMIN' | 'PHOTOGRAPHER' | 'EDITOR') => {
    setSelectedRole(role);
    setAuthError(null);
    if (role === 'CLIENT') {
      setEmail('client@singhania.com');
    } else if (role === 'SUPER_ADMIN') {
      setEmail('admin@dsphotography.com');
    } else if (role === 'PHOTOGRAPHER') {
      setEmail('photographer@dsphotography.com');
    } else {
      setEmail('editor@dsphotography.com');
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (selectedRole === 'CLIENT') {
      try {
        const { profile, bookingNumber } = dsApi.authenticateClient(email, password);
        loginWithProfile(profile);
        const target =
          fromPath && fromPath.startsWith('/client-portal')
            ? fromPath
            : `/client-portal/bookings/${bookingNumber}`;
        navigate(target, { replace: true });
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'Invalid client credentials.');
      }
    } else {
      loginAs(selectedRole);
      const target =
        fromPath && fromPath.startsWith('/studio-admin')
          ? fromPath
          : '/studio-admin';
      navigate(target, { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-luxury-noir text-luxury-ivory flex flex-col justify-between p-6">
      <div className="max-w-7xl w-full mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-xs uppercase tracking-widest text-luxury-champagne/70 hover:text-luxury-gold transition-colors">
          <ArrowLeft className="w-4 h-4" /> Return to Public Website
        </Link>
        <span className="text-[10px] uppercase tracking-widest text-luxury-gold font-semibold">
          DS Studio Security Gateway
        </span>
      </div>

      <div className="max-w-md w-full mx-auto glass-card p-8 sm:p-10 border border-luxury-gold/40 shadow-2xl relative my-8">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-full border border-luxury-gold/50 bg-black overflow-hidden mx-auto flex items-center justify-center p-0.5 mb-4 shadow-lg shadow-black/80">
            <img src="/ds_logo_circle.png" alt="DS Logo" className="w-full h-full object-cover" />
          </div>
          <h2 className="font-serif text-3xl text-luxury-ivory">Portal Authentication</h2>
          <p className="text-xs text-luxury-champagne/70 font-light mt-1">
            Access your private client vault or administrative workspace.
          </p>
        </div>

        {/* Quick Role Switcher Tabs */}
        <div className="grid grid-cols-2 gap-2 mb-6">
          <button
            type="button"
            onClick={() => handleRoleSelect('CLIENT')}
            className={`py-2 px-3 text-xs uppercase tracking-wider font-semibold border transition-all flex items-center justify-center gap-1.5 ${
              selectedRole === 'CLIENT'
                ? 'bg-luxury-gold text-black border-luxury-gold'
                : 'border-white/10 text-luxury-champagne hover:border-luxury-gold/50'
            }`}
          >
            <User className="w-3.5 h-3.5" /> Client Login
          </button>
          <button
            type="button"
            onClick={() => handleRoleSelect('SUPER_ADMIN')}
            className={`py-2 px-3 text-xs uppercase tracking-wider font-semibold border transition-all flex items-center justify-center gap-1.5 ${
              selectedRole === 'SUPER_ADMIN'
                ? 'bg-luxury-gold text-black border-luxury-gold'
                : 'border-white/10 text-luxury-champagne hover:border-luxury-gold/50'
            }`}
          >
            <Shield className="w-3.5 h-3.5" /> Studio Admin
          </button>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">
              Authorized Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#161616] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider text-luxury-champagne mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#161616] border border-white/15 p-3 text-xs text-luxury-ivory focus:border-luxury-gold focus:outline-none"
            />
          </div>

          {authError && (
            <div role="alert" className="p-3 bg-red-950/60 border border-red-500/50 text-xs text-red-200">
              {authError}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3.5 bg-luxury-gold text-black font-semibold text-xs uppercase tracking-[0.2em] hover:bg-luxury-goldLight transition-colors flex items-center justify-center gap-2 mt-2"
          >
            <Lock className="w-4 h-4" /> Enter Secure Vault
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-white/10 text-center text-[11px] text-luxury-champagne/60 font-light">
          Secured with Supabase Row Level Security • Trichy, Kattur
        </div>
      </div>

      <div className="text-center text-xs text-luxury-champagne/40">
        © 1999 – 2026 DS Photography Studio. All Rights Reserved.
      </div>
    </div>
  );
};
