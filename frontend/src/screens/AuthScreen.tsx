import React, { useState } from 'react';
import { Shield, LogIn, UserPlus, Sparkles } from 'lucide-react';
import { Participant } from '../services/mockData';

interface AuthScreenProps {
  participants: Participant[];
  onSignInUser: (userId: string) => void;
  onRegisterMockUser: (name: string, email: string) => void;
}

export default function AuthScreen({
  participants,
  onSignInUser,
  onRegisterMockUser,
}: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('ayush@winterhacks.in');
  const [password, setPassword] = useState('••••••••••');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'login') {
      const matched =
        participants.find((p) => p.email.toLowerCase() === email.trim().toLowerCase()) ??
        participants[0];
      onSignInUser(matched.id);
    } else {
      onRegisterMockUser(name.trim() || 'Meera Kapoor', email.trim() || 'meera@winterhacks.in');
    }
  };

  return (
    <div className="mx-auto max-w-4xl py-4 pb-14">
      <div className="wood-panel grid grid-cols-1 overflow-hidden rounded-[28px] lg:grid-cols-2">
        {/* Left: Cozy Cabin Library Atmosphere (Image 3) */}
        <div className="relative min-h-[260px] overflow-hidden border-b-[3px] lg:border-b-0 lg:border-r-[3px] border-[#987054]">
          <img
            src="/images/cabin-library.jpg"
            alt="Cozy Cabin Library Portal"
            className="h-full w-full object-cover object-center scale-[1.15]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B132B]/95 via-[#0B132B]/40 to-transparent" />
          <div className="absolute bottom-5 left-5 right-5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD166] bg-[#0B132B]/85 px-3 py-1 font-pixel text-xs font-bold text-[#FFD166]">
              <Shield className="h-3.5 w-3.5" />
              COZY CABIN PORTAL (MOCK COGNITO)
            </span>
            <h1 className="mt-2 font-serif text-2xl sm:text-3xl font-extrabold text-[#F8F7F1]">
              Step Inside the Warm Cabin
            </h1>
            <p className="mt-1 text-xs font-medium text-[#F4E8D2]/90">
              Sign in to manage your Indian city, curate your secret wishlist, and unwrap your 3D gift box.
            </p>
          </div>
        </div>

        {/* Right: RPG Login / Register Form + Instant Demo Buttons */}
        <div className="parchment-card border-0 rounded-none p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex gap-2 rounded-xl bg-[#EAD8B8] p-1 border-2 border-[#987054] mb-5">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`flex-1 rounded-lg py-2 font-pixel text-xs font-bold transition-all ${
                  mode === 'login' ? 'bg-[#2A160B] text-[#FFD166]' : 'text-[#4A2C2A]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`flex-1 rounded-lg py-2 font-pixel text-xs font-bold transition-all ${
                  mode === 'register' ? 'bg-[#2A160B] text-[#FFD166]' : 'text-[#4A2C2A]'
                }`}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === 'register' && (
                <div>
                  <label className="block font-pixel text-xs font-bold text-[#4A2C2A] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Meera Kapoor"
                    className="parchment-inset w-full rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#2A160B] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block font-pixel text-xs font-bold text-[#4A2C2A] mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="parchment-inset w-full rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#2A160B] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-pixel text-xs font-bold text-[#4A2C2A] mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="parchment-inset w-full rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#2A160B] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="btn-rpg btn-crimson flex w-full items-center justify-center gap-2 rounded-xl py-3 font-pixel text-sm sm:text-base font-bold"
              >
                {mode === 'login' ? <LogIn className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
                <span>{mode === 'login' ? 'Enter Cabin Lobby' : 'Register & Join Sleigh'}</span>
              </button>
            </form>
          </div>

          {/* Instant One-Click Hackathon Demo Logins */}
          <div className="mt-6 border-t-2 border-[#987054]/25 pt-4 space-y-2.5">
            <p className="flex items-center gap-1.5 font-pixel text-xs font-bold text-[#4A2C2A]">
              <Sparkles className="h-3.5 w-3.5 text-[#D62828]" />
              One-Click Demo Logins:
            </p>
            <button
              type="button"
              onClick={() => onSignInUser('u-ayush')}
              className="btn-rpg btn-gold flex w-full items-center justify-center gap-2 rounded-xl py-2.5 font-pixel text-xs sm:text-sm font-bold"
            >
              Instant Demo Login as Organiser (Ayush)
            </button>
            <button
              type="button"
              onClick={() => onSignInUser('u-rohan')}
              className="btn-rpg btn-pine flex w-full items-center justify-center gap-2 rounded-xl py-2.5 font-pixel text-xs sm:text-sm font-bold"
            >
              Instant Demo Login as Participant (Rohan)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
