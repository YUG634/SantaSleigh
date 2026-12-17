import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  KeyRound,
  Sparkles,
  Users,
  Gift,
  MapPin,
  Lock,
} from 'lucide-react';
import { GroupState, Participant, ScreenId } from '../services/mockData';
import { GroupProgressView } from '../services/mockBackend';
import FlyingSleigh3D from '../components/three/FlyingSleigh3D';
import VillageDiorama3D from '../components/three/VillageDiorama3D';
import IndiaSleighMap, { CityMarkerData } from '../components/IndiaSleighMap';
import CartoonAvatar from '../components/CartoonAvatar';

interface LandingScreenProps {
  group: GroupState;
  participants: Participant[];
  progress: GroupProgressView;
  cityMarkers: CityMarkerData[];
  onNavigate: (screen: ScreenId) => void;
  onQuickJoin: (code: string) => Promise<void>;
  onEnterDemoLobby: () => void;
  onPreviewReveal: () => void;
}

export default function LandingScreen({
  group,
  participants,
  progress,
  cityMarkers,
  onNavigate,
  onQuickJoin,
  onEnterDemoLobby,
  onPreviewReveal,
}: LandingScreenProps) {
  const [inviteCode, setInviteCode] = useState(group.inviteCode);
  const [joining, setJoining] = useState(false);

  const featuredFriends = [
    { name: 'Rohan', city: 'Mumbai', avatar: 'elf' as const },
    { name: 'Priya', city: 'Delhi', avatar: 'owl' as const },
    { name: 'Ananya', city: 'Bengaluru', avatar: 'fox' as const },
    { name: 'Ayush', city: 'Vadodara', avatar: 'reindeer' as const },
  ];

  const transitPct =
    progress.totalActive > 0
      ? Math.round((progress.dispatchedCount / progress.totalActive) * 100)
      : 0;

  const handleQuickJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setJoining(true);
    await onQuickJoin(inviteCode);
    setJoining(false);
  };

  return (
    <div className="space-y-10 pb-16">
      {/* FULL-BLEED HERO WITH IMAGE 1 (SNOWY ALPINE VILLAGE) + 3D FLYING SLEIGH */}
      <section className="relative -mx-4 sm:-mx-6 -mt-6 min-h-[88vh] overflow-hidden border-b-[4px] border-[#987054] shadow-rpg flex flex-col justify-center">
        {/* Cropped Alpine Village Artwork (scale-[1.12] crops any edge watermark cleanly) */}
        <img
          src="/images/alpine-village.jpg"
          alt="Snowy Alpine Village at Night"
          className="absolute inset-0 h-full w-full object-cover object-center scale-[1.12] select-none"
        />

        {/* Twilight Vignette & Warm Horizon Glow */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#0B132B]/75 via-[#0B132B]/45 to-[#0B132B]/90"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(255,209,102,0.16),transparent_62%)]"
        />

        {/* Twinkling Sky Stars */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-48">
          {[
            ['10%', '18%'],
            ['24%', '12%'],
            ['41%', '20%'],
            ['62%', '11%'],
            ['78%', '19%'],
            ['90%', '14%'],
          ].map(([left, top], i) => (
            <span
              key={i}
              style={{ left, top, animationDelay: `${i * 0.4}s` }}
              className="absolute h-1.5 w-1.5 rounded-full bg-[#FFD166] animate-pulse shadow-[0_0_10px_#FFD166]"
            />
          ))}
        </div>

        {/* Interactive 3D Sleigh Gliding Across Upper Sky */}
        <div className="relative z-10 w-full pt-2">
          <FlyingSleigh3D className="h-32 sm:h-40 w-full" />
        </div>

        {/* Centered Radiant Gold Hero Block */}
        <div className="relative z-10 mx-auto max-w-4xl px-4 pb-12 pt-2 text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#FFD166] bg-[#070D1F]/92 px-4 py-1.5 text-xs sm:text-sm font-bold text-[#FFE8A3] shadow-goldglow backdrop-blur-md"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>
              {participants.filter((p) => p.status !== 'DROPPED').length} Friends Active • 12 Indian Cities Connected
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="gold-title-gradient font-serif text-5xl sm:text-6xl md:text-7xl font-black tracking-wider leading-tight"
          >
            SANTA&apos;S SLEIGH
          </motion.h1>

          <p className="mt-2 font-display text-xl sm:text-2xl font-bold tracking-wide text-[#FFF3C4] drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
            A Little Magic. A Lot of Giving.
          </p>

          <p className="mx-auto mt-3.5 max-w-2xl rounded-2xl border border-[#E6BC78]/35 bg-[#0B132B]/80 px-6 py-3.5 text-sm sm:text-base font-medium text-[#F8F7F1] shadow-lg backdrop-blur-md">
            Gather your circle across India, unwrap your secret match in 3D, and watch sleighs deliver gifts in real time.
          </p>

          {/* Refined CTA Buttons */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('create')}
              className="btn-rpg btn-crimson inline-flex items-center gap-2.5 rounded-2xl px-7 py-3.5 text-sm sm:text-base font-extrabold tracking-wide"
            >
              <span>CREATE A PARTY</span>
              <ArrowRight className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('join')}
              className="btn-rpg btn-cream inline-flex items-center gap-2.5 rounded-2xl px-7 py-3.5 text-sm sm:text-base font-extrabold tracking-wide"
            >
              <KeyRound className="h-5 w-5 text-[#987054]" />
              <span>JOIN WITH CODE</span>
            </button>
          </div>
        </div>
      </section>

      {/* DUAL FEATURE SHOWCASE USING IMAGE 2 & IMAGE 3 */}
      <section className="grid grid-cols-1 gap-7 lg:grid-cols-2">
        {/* Showcase Card 1: Image 2 — Cozy Pixel Tavern & Christmas Tree Hall */}
        <motion.div
          whileHover={{ y: -4 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="wood-panel flex flex-col justify-between rounded-[26px] p-5"
        >
          <div>
            {/* Framed Pixel Tavern Image (cleanly crops out corner marks) */}
            <div className="relative h-60 sm:h-64 w-full overflow-hidden rounded-2xl border-[3px] border-[#E6BC78] shadow-inner">
              <img
                src="/images/tavern-lobby.jpg"
                alt="Cozy Pixel Tavern and Christmas Tree Hall"
                className="h-full w-full object-cover object-center scale-[1.14]"
              />
              <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0B132B]/90 to-transparent" />
              <div className="absolute bottom-3 left-3 flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD166] bg-[#0B132B]/85 px-3 py-1 font-pixel text-xs font-bold text-[#FFD166]">
                  <Users className="h-3.5 w-3.5" />
                  TAVERN LOBBY
                </span>
              </div>
            </div>

            <h2 className="mt-4 font-serif text-2xl font-extrabold text-[#FFD166]">
              Gather in the Festive Lobby
            </h2>
            <p className="mt-1 text-xs sm:text-sm font-medium text-[#F4E8D2]/90">
              See friends check in from every corner of India, configure exclusion pairs, and launch the constraint-based draw.
            </p>

            {/* Live Online Friends Mock Widget */}
            <div className="mt-4 grid grid-cols-2 gap-2">
              {featuredFriends.map((f) => (
                <div
                  key={f.name}
                  className="flex items-center gap-2.5 rounded-xl border-2 border-[#987054]/60 bg-[#0B132B]/65 px-2.5 py-2"
                >
                  <div className="relative">
                    <CartoonAvatar avatarId={f.avatar} size={32} />
                    <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0B132B]" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-pixel text-xs font-bold text-[#F8F7F1]">
                      {f.name} <span className="text-[#FFD166]">•</span> {f.city}
                    </p>
                    <p className="text-[10px] text-emerald-300 font-semibold">Online in Lobby</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onEnterDemoLobby}
            className="btn-rpg btn-gold mt-5 flex w-full items-center justify-center gap-2 rounded-xl py-3 font-pixel text-sm sm:text-base font-bold"
          >
            <span>Enter Demo Lobby</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </motion.div>

        {/* Showcase Card 2: Image 3 — Isometric Golden Cabin Library & Fireplace */}
        <motion.div
          whileHover={{ y: -4 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="wood-panel flex flex-col justify-between rounded-[26px] p-5"
        >
          <div>
            {/* Framed Cabin Library Image (cleanly crops out corner marks) */}
            <div className="relative h-60 sm:h-64 w-full overflow-hidden rounded-2xl border-[3px] border-[#E6BC78] shadow-inner">
              <img
                src="/images/cabin-library.jpg"
                alt="Isometric Golden Cabin Library and Fireplace"
                className="h-full w-full object-cover object-center scale-[1.15]"
              />
              <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0B132B]/90 to-transparent" />
              <div className="absolute bottom-3 left-3 flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD166] bg-[#0B132B]/85 px-3 py-1 font-pixel text-xs font-bold text-[#FFD166]">
                  <Gift className="h-3.5 w-3.5" />
                  THE ELF&apos;S DESK &amp; VAULT
                </span>
              </div>
            </div>

            <h2 className="mt-4 font-serif text-2xl font-extrabold text-[#FFD166]">
              The Elf&apos;s Desk &amp; Mystery Vault
            </h2>
            <p className="mt-1 text-xs sm:text-sm font-medium text-[#F4E8D2]/90">
              Pin secret wishlist gift tags within budget—only your matched Secret Santa can ever see them when unwrapping the 3D Vault.
            </p>

            {/* Secret Wishlist Tag Preview */}
            <div className="parchment-card mt-4 rounded-2xl p-3.5">
              <div className="flex items-center justify-between border-b border-[#987054]/30 pb-2 mb-2">
                <span className="inline-flex items-center gap-1.5 font-pixel text-xs font-bold text-[#2D6A4F]">
                  <Lock className="h-3.5 w-3.5" />
                  Secret Gift Tag Preview
                </span>
                <span className="rounded-full bg-[#FFD166]/50 px-2 py-0.5 text-[10px] font-extrabold text-[#2A160B]">
                  Budget ≤ ₹{group.budget}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <div>
                  <p className="font-bold text-[#2A160B]">Brass &amp; Ceramic Pour-Over Dripper</p>
                  <p className="text-[11px] text-[#4A2C2A]">Note: Love cozy morning brews</p>
                </div>
                <span className="shrink-0 rounded-lg bg-[#2D6A4F] px-2.5 py-1 font-pixel text-xs font-bold text-white">
                  ₹780
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onPreviewReveal}
            className="btn-rpg btn-crimson mt-5 flex w-full items-center justify-center gap-2 rounded-xl py-3 font-pixel text-sm sm:text-base font-bold"
          >
            <Sparkles className="h-4 w-4" />
            <span>Preview 3D Gift Reveal</span>
          </button>
        </motion.div>
      </section>

      {/* BOTTOM DOCK: QUICK-JOIN BAR + 3D VILLAGE DIORAMA + LIVE INDIA MAP MINI-PREVIEW */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Quick-Join Invite Code Bar */}
        <div className="parchment-card flex flex-col justify-between rounded-[24px] p-5">
          <div>
            <span className="inline-block rounded-full bg-[#2D6A4F] px-3 py-1 font-pixel text-xs font-bold text-white">
              QUICK JOIN PARTY
            </span>
            <h3 className="mt-2.5 font-serif text-xl font-extrabold text-[#2A160B]">
              Have an Invite Code?
            </h3>
            <p className="mt-1 text-xs font-medium text-[#4A2C2A]">
              Enter <span className="font-bold">{group.inviteCode}</span> to preview party details and step straight into the lobby.
            </p>

            <form onSubmit={handleQuickJoinSubmit} className="mt-4 space-y-3">
              <input
                type="text"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                placeholder="SANTA-2026-XMAS"
                className="parchment-inset w-full rounded-xl px-4 py-2.5 font-pixel text-base font-bold tracking-wider text-[#2A160B] focus:outline-none"
              />
              <button
                type="submit"
                disabled={joining}
                className="btn-rpg btn-pine flex w-full items-center justify-center gap-2 rounded-xl py-2.5 font-pixel text-sm font-bold"
              >
                <KeyRound className="h-4 w-4" />
                <span>{joining ? 'Checking Code...' : 'Preview & Join Party'}</span>
              </button>
            </form>
          </div>
          <p className="mt-3 text-[11px] font-bold text-[#6E4B32]">
            Party: {group.name} • Budget ₹{group.budget.toLocaleString('en-IN')}
          </p>
        </div>

        {/* Interactive 3D Village Diorama */}
        <div className="parchment-card flex flex-col justify-between rounded-[24px] p-5">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="inline-block rounded-full bg-[#D62828] px-3 py-1 font-ui text-xs font-bold text-white">
                3D WINTER MINIATURE
              </span>
              <span className="text-[11px] font-bold text-[#6E4B32]">Hover to Tilt</span>
            </div>
            <VillageDiorama3D heightClass="h-44" />
          </div>
          <p className="mt-3 text-xs font-semibold text-[#4A2C2A]">
            Built with interactive Three.js &amp; Bloom glow—move your cursor across the cottage to peek around the snowy pines.
          </p>
        </div>

        {/* Live India Sleigh Map Mini-Preview */}
        <div className="parchment-card flex flex-col justify-between rounded-[24px] p-5">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#0B132B] px-3 py-1 font-pixel text-xs font-bold text-[#FFD166]">
                <MapPin className="h-3 w-3" />
                LIVE INDIA MAP
              </span>
              <span className="font-pixel text-xs font-bold text-[#2D6A4F]">
                {progress.dispatchedCount} / {progress.totalActive} In Transit ({transitPct}%)
              </span>
            </div>
            <IndiaSleighMap
              variant="mini"
              cityMarkers={cityMarkers}
              sleighRoutes={progress.sleighRoutes}
              heightClass="h-44"
            />
          </div>
          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="btn-rpg btn-gold mt-3 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 font-pixel text-sm font-bold"
          >
            <span>Open Real-Time India Map</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
