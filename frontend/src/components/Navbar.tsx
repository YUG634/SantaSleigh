import React, { useState } from 'react';
import {
  Bell,
  Volume2,
  VolumeX,
  Snowflake,
  MapPin,
  Gift,
  Users,
  Sparkles,
  LogIn,
  LogOut,
  Home,
} from 'lucide-react';
import { NotificationItem, Participant, ScreenId } from '../services/mockData';
import CartoonAvatar from './CartoonAvatar';

interface NavbarProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  currentUser: Participant | null;
  groupName: string;
  audioMuted: boolean;
  onToggleAudio: () => void;
  snowEnabled: boolean;
  onToggleSnow: () => void;
  notifications: NotificationItem[];
  onMarkNotificationsRead: () => void;
  onSignOut: () => void;
  transparentOverlay?: boolean;
}

export default function Navbar({
  activeScreen,
  onNavigate,
  currentUser,
  groupName,
  audioMuted,
  onToggleAudio,
  snowEnabled,
  onToggleSnow,
  notifications,
  onMarkNotificationsRead,
  onSignOut,
  transparentOverlay = false,
}: NavbarProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const navItems: Array<{ id: ScreenId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'landing', label: 'Village', icon: Home },
    { id: 'lobby', label: 'Lobby', icon: Users },
    { id: 'map', label: 'Live Map', icon: MapPin },
    { id: 'wishlist', label: 'Wishlist', icon: Gift },
    { id: 'reveal', label: '3D Vault', icon: Sparkles },
  ];

  const handleToggleNotifs = () => {
    const next = !notifOpen;
    setNotifOpen(next);
    if (next && unreadCount > 0) {
      onMarkNotificationsRead();
    }
  };

  return (
    <header
      className={`sticky top-0 z-40 border-b-[2px] border-[#E6BC78]/45 transition-colors ${
        transparentOverlay
          ? 'bg-[#070D1F]/95 backdrop-blur-md'
          : 'bg-[#070D1F]'
      } shadow-[0_8px_24px_rgba(0,0,0,0.6)]`}
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
        {/* Left: Emblem + WINTER HACKS 2026 Badge */}
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="group flex items-center gap-2.5 text-left focus:outline-none shrink-0"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#FFD166] bg-gradient-to-br from-[#D62828] to-[#9E1B1B] shadow-rpg-sm group-hover:-translate-y-0.5 transition-transform">
            <svg viewBox="0 0 40 32" className="h-6 w-6" aria-hidden="true">
              <path d="M4 25 Q12 30 31 27 Q37 26 38 20" stroke="#FFD166" strokeWidth="3" strokeLinecap="round" fill="none" />
              <path d="M8 14 C8 22, 15 24, 27 24 L34 19 L30 13 L23 15 L14 11 Z" fill="#F8F7F1" stroke="#2A160B" strokeWidth="2" />
              <circle cx="16" cy="12" r="4.5" fill="#2D6A4F" stroke="#2A160B" strokeWidth="1.6" />
            </svg>
          </div>
          <div>
            <span className="block font-serif text-base sm:text-lg font-extrabold leading-none text-[#FFF9E3] group-hover:text-[#FFD166] transition-colors">
              SANTA&apos;S SLEIGH
            </span>
            <span className="mt-1 inline-block rounded bg-[#16203B] border border-[#E6BC78]/40 px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#FFD166]">
              WINTER HACKS 2026 | WEMAKEDEVS × AWS
            </span>
          </div>
        </button>

        {/* Center: Primary Navigation */}
        <nav className="order-3 lg:order-2 flex w-full lg:w-auto items-center justify-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              activeScreen === item.id ||
              (item.id === 'reveal' && activeScreen === 'locked');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-all duration-200 whitespace-nowrap border ${
                  active
                    ? 'border-[#FFD166] bg-[#FFD166] text-[#241409] shadow-md'
                    : 'border-transparent text-[#F8F7F1] hover:bg-[#1C2541] hover:border-[#E6BC78]/35 hover:text-[#FFD166]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: Snow, Audio, Bell, Sign In / Profile */}
        <div className="order-2 lg:order-3 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleSnow}
            title={snowEnabled ? 'Pause snowfall' : 'Enable snowfall'}
            className={`flex h-9 w-9 items-center justify-center rounded-xl border-2 transition-colors ${
              snowEnabled
                ? 'border-[#DCECF5]/50 bg-[#263B57] text-[#DCECF5]'
                : 'border-[#263B57] bg-[#1C2541] text-slate-400'
            }`}
          >
            <Snowflake className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleAudio}
            title={audioMuted ? 'Enable holiday chimes' : 'Mute audio'}
            className={`flex h-9 w-9 items-center justify-center rounded-xl border-2 transition-colors ${
              !audioMuted
                ? 'border-[#FFD166] bg-[#FFD166]/20 text-[#FFD166]'
                : 'border-[#263B57] bg-[#1C2541] text-slate-400 hover:text-white'
            }`}
          >
            {audioMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={handleToggleNotifs}
              aria-label="Notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#263B57] bg-[#1C2541] text-[#F8F7F1] hover:border-[#FFD166] transition-colors"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#D62828] text-[10px] font-extrabold text-white ring-2 ring-[#070D1F]">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="parchment-card absolute right-0 mt-2 w-80 rounded-2xl p-3.5 z-50">
                <div className="flex items-center justify-between border-b-2 border-[#987054]/25 pb-2 mb-2">
                  <span className="font-serif text-sm font-extrabold text-[#2A160B]">
                    North Pole Alerts
                  </span>
                  <span className="text-[11px] font-bold text-[#987054]">{groupName}</span>
                </div>
                {notifications.length === 0 ? (
                  <p className="py-4 text-center text-xs font-semibold text-[#987054]">
                    All quiet in the village!
                  </p>
                ) : (
                  <ul className="max-h-64 space-y-2 overflow-y-auto pr-1">
                    {notifications.map((n) => (
                      <li
                        key={n.id}
                        className="rounded-xl border-2 border-[#987054]/30 bg-white/80 p-2.5 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[#2A160B]">{n.title}</span>
                          <span className="text-[10px] font-semibold text-[#987054] shrink-0">
                            {n.timestamp}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] leading-snug text-[#4A2C2A]">
                          {n.message}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {currentUser ? (
            <div className="flex items-center gap-1.5 rounded-full border-2 border-[#E6BC78] bg-[#1C2541] pl-1 pr-2.5 py-0.5">
              <button
                type="button"
                onClick={() => onNavigate('wishlist')}
                className="flex items-center gap-2 text-left"
              >
                <CartoonAvatar avatarId={currentUser.avatar} size={28} />
                <div className="hidden sm:block leading-tight">
                  <p className="text-xs font-bold text-[#F8F7F1]">
                    {currentUser.name.split(' ')[0]}
                  </p>
                  <p className="text-[10px] font-semibold text-[#FFD166]">{currentUser.city}</p>
                </div>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                title="Sign out"
                className="ml-1 rounded-full p-1 text-slate-400 hover:bg-[#263B57] hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('auth')}
              className="btn-rpg btn-gold inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 font-pixel text-xs sm:text-sm font-bold"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
