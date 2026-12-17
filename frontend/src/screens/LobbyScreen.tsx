import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Copy,
  Check,
  Crown,
  MapPin,
  CheckCircle2,
  Clock,
  Ban,
  AlertTriangle,
  RotateCcw,
  Gift,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { GroupState, Participant, RestrictedPair, ScreenId } from '../services/mockData';
import { runSecretSantaDrawSync } from '../services/mockBackend';
import CartoonAvatar from '../components/CartoonAvatar';

interface LobbyScreenProps {
  group: GroupState;
  participants: Participant[];
  restrictedPairs: RestrictedPair[];
  currentUser: Participant | null;
  drawError: string;
  onRunDraw: () => Promise<void>;
  onResetToPreDraw: () => void;
  onAddRestriction: (userA: string, userB: string) => void;
  onRemoveRestriction: (id: string) => void;
  onNavigate: (screen: ScreenId) => void;
}

export default function LobbyScreen({
  group,
  participants,
  restrictedPairs,
  currentUser,
  drawError,
  onRunDraw,
  onResetToPreDraw,
  onAddRestriction,
  onRemoveRestriction,
  onNavigate,
}: LobbyScreenProps) {
  const [copied, setCopied] = useState(false);
  const [isShuffling, setIsShuffling] = useState(false);
  const [newA, setNewA] = useState(participants[0]?.id ?? '');
  const [newB, setNewB] = useState(participants[1]?.id ?? '');
  const [impossibleModalError, setImpossibleModalError] = useState<string | null>(null);

  const activeParticipants = participants.filter((p) => p.status !== 'DROPPED');
  const isOrganiser =
    currentUser?.id === group.organizerId || currentUser?.role === 'ORGANISER';

  const wishlistReadyCount = activeParticipants.filter((p) => p.wishlist.length >= 3).length;
  const readinessPct =
    activeParticipants.length > 0
      ? Math.round((wishlistReadyCount / activeParticipants.length) * 100)
      : 0;

  const daysUntilDeadline = useMemo(() => {
    const now = new Date('2026-12-16T12:00:00Z');
    const target = new Date(`${group.deadline}T23:59:59Z`);
    return Math.max(0, Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
  }, [group.deadline]);

  const handleCopyInvite = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(group.inviteCode).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleStartDraw = async () => {
    setIsShuffling(true);
    setTimeout(async () => {
      await onRunDraw();
      setIsShuffling(false);
    }, 950);
  };

  const handleTestImpossibleConstraint = () => {
    const first = activeParticipants[0];
    if (!first) return;
    // Block first participant from drawing every other participant
    const impossibleRules: RestrictedPair[] = activeParticipants
      .slice(1)
      .map((other, idx) => ({
        id: `test-imp-${idx}`,
        userA: first.id,
        userB: other.id,
      }));
    const res = runSecretSantaDrawSync(activeParticipants, impossibleRules);
    if (!res.ok) {
      setImpossibleModalError(res.error);
    }
  };

  const getName = (id: string) => participants.find((p) => p.id === id)?.name ?? id;

  return (
    <div className="space-y-6 pb-16">
      {/* Group Header with Framed Pixel Tavern Accent */}
      <div className="wood-panel relative overflow-hidden rounded-[28px] p-5 sm:p-7">
        <img
          src="/images/tavern-lobby.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center scale-[1.14] opacity-20"
        />
        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="rounded-full bg-[#FFD166] px-3 py-0.5 font-pixel text-xs font-bold text-[#2A160B]">
                FESTIVE GROUP LOBBY
              </span>
              <span
                className={`rounded-full px-3 py-0.5 font-pixel text-xs font-bold ${
                  group.status === 'DRAW_COMPLETED'
                    ? 'bg-[#2D6A4F] text-white border border-[#FFD166]/60'
                    : 'bg-amber-200 text-[#2A160B]'
                }`}
              >
                {group.status === 'DRAW_COMPLETED'
                  ? `Draw Complete (v${group.drawVersion})`
                  : 'Pre-Draw Gathering'}
              </span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-extrabold text-[#FFD166]">
              {group.name}
            </h1>

            {/* Readiness XP Bar */}
            <div className="mt-3 max-w-md">
              <div className="flex items-center justify-between text-xs font-bold text-[#F4E8D2] mb-1">
                <span>Party Readiness XP ({wishlistReadyCount}/{activeParticipants.length} Wishlists Ready)</span>
                <span className="font-pixel text-[#FFD166]">{readinessPct}%</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full border-2 border-[#2A160B] bg-[#0B132B]/80">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#FB8500] via-[#FFD166] to-[#2D6A4F] transition-all duration-500"
                  style={{ width: `${Math.max(readinessPct, 8)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="parchment-card rounded-2xl px-4 py-2.5 text-center">
              <p className="text-[10px] font-extrabold uppercase text-[#987054]">Budget</p>
              <p className="font-pixel text-lg font-bold text-[#2A160B]">
                ₹{group.budget.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="parchment-card rounded-2xl px-4 py-2.5 text-center">
              <p className="text-[10px] font-extrabold uppercase text-[#987054]">Countdown</p>
              <p className="font-pixel text-lg font-bold text-[#D62828]">
                {daysUntilDeadline} Days
              </p>
            </div>
            <div className="parchment-card flex items-center gap-2.5 rounded-2xl px-4 py-2.5">
              <div>
                <p className="text-[10px] font-extrabold uppercase text-[#987054]">Invite Code</p>
                <p className="font-pixel text-sm font-bold text-[#2A160B]">{group.inviteCode}</p>
              </div>
              <button
                type="button"
                onClick={handleCopyInvite}
                className="btn-rpg btn-cream rounded-xl p-2"
                title="Copy invite code"
              >
                {copied ? <Check className="h-4 w-4 text-[#2D6A4F]" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Draw Error Alert */}
      <AnimatePresence>
        {drawError && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-start gap-3 rounded-2xl border-[3px] border-[#D62828] bg-rose-100 p-4 text-[#2A160B] shadow-rpg-sm"
          >
            <AlertTriangle className="h-6 w-6 shrink-0 text-[#D62828] mt-0.5" />
            <div>
              <h3 className="font-serif text-base font-extrabold text-[#D62828]">
                Constraint Conflict Detected
              </h3>
              <p className="mt-0.5 text-sm font-semibold text-[#4A2C2A]">{drawError}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Grid: Participant Cards + Draw & Restrictions Panel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-extrabold text-[#F8F7F1]">
              Party Adventurers ({activeParticipants.length})
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('wishlist')}
              className="btn-rpg btn-cream rounded-xl px-3.5 py-1.5 font-pixel text-xs font-bold"
            >
              Edit My Profile &amp; Wishlist
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {activeParticipants.map((p, idx) => {
              const ready = p.wishlist.length >= 3;
              const isMe = currentUser?.id === p.id;
              return (
                <motion.div
                  key={p.id}
                  animate={
                    isShuffling
                      ? { rotate: [0, -2, 2, -1, 0], scale: [1, 1.03, 0.98, 1] }
                      : {}
                  }
                  transition={{ repeat: isShuffling ? Infinity : 0, duration: 0.35, delay: idx * 0.05 }}
                  className={`parchment-card flex items-center justify-between gap-3 rounded-2xl p-3.5 ${
                    isMe ? 'ring-4 ring-[#FFD166]' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative">
                      <CartoonAvatar avatarId={p.avatar} size={48} />
                      {p.online && (
                        <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-[#F4E8D2]" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate font-serif text-sm sm:text-base font-extrabold text-[#2A160B]">
                          {p.name}
                        </p>
                        {p.role === 'ORGANISER' && (
                          <Crown className="h-4 w-4 shrink-0 text-[#FB8500] fill-[#FFD166]" />
                        )}
                        {isMe && (
                          <span className="rounded-full bg-[#FFD166] px-2 py-0.5 font-pixel text-[10px] font-bold text-[#2A160B]">
                            YOU
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-bold text-[#987054]">
                        <MapPin className="h-3.5 w-3.5 text-[#D62828]" />
                        <span>{p.city}</span>
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {ready ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 border border-emerald-400 px-2.5 py-1 font-pixel text-[11px] font-bold text-emerald-900">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Wishlist Ready
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 border border-amber-400 px-2.5 py-1 font-pixel text-[11px] font-bold text-amber-900">
                        <Clock className="h-3.5 w-3.5" />
                        {p.wishlist.length}/3 Items
                      </span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Right: Organiser Draw Engine & Restrictions */}
        <div className="space-y-5">
          <div className="parchment-card rounded-[24px] p-5">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-5 w-5 text-[#D62828]" />
              <h2 className="font-serif text-xl font-extrabold text-[#2A160B]">
                Constraint Draw Engine
              </h2>
            </div>

            {group.status === 'PRE_DRAW' ? (
              <div className="space-y-3">
                <p className="text-xs font-semibold text-[#4A2C2A] leading-relaxed">
                  Randomized backtracking ensures 1 gift given &amp; received per player, zero self-draws, and full respect for restricted pairs.
                </p>
                <button
                  type="button"
                  disabled={isShuffling || (!isOrganiser && Boolean(currentUser))}
                  onClick={handleStartDraw}
                  className="btn-rpg btn-crimson flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 font-pixel text-sm sm:text-base font-bold disabled:opacity-60"
                >
                  <Sparkles className={`h-5 w-5 ${isShuffling ? 'animate-spin' : ''}`} />
                  <span>{isShuffling ? 'Shuffling Matches...' : 'Start Secret Santa Draw ✨'}</span>
                </button>
                {!isOrganiser && (
                  <p className="text-[11px] font-bold text-[#987054] text-center">
                    Switch to &ldquo;Organiser (Pre-Draw)&rdquo; in the Demo Bar to run the draw.
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="rounded-xl border-2 border-[#2D6A4F] bg-emerald-50 p-3 text-xs font-bold text-emerald-950">
                  Assignments are sealed! Head to the 3D Mystery Vault to unwrap your secret match.
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('reveal')}
                  className="btn-rpg btn-crimson flex w-full items-center justify-center gap-2 rounded-2xl py-3 font-pixel text-sm font-bold"
                >
                  <Gift className="h-4 w-4" />
                  <span>Enter 3D Mystery Vault</span>
                </button>
                <button
                  type="button"
                  onClick={onResetToPreDraw}
                  className="btn-rpg btn-cream flex w-full items-center justify-center gap-1.5 rounded-xl py-2 font-pixel text-xs font-bold"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset to Pre-Draw</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleTestImpossibleConstraint}
              className="mt-3 w-full rounded-xl border-2 border-dashed border-[#D62828]/50 py-2 font-pixel text-xs font-bold text-[#D62828] hover:bg-rose-50 transition-colors"
            >
              Test Impossible Constraint Warning
            </button>
          </div>

          <div className="parchment-card rounded-[24px] p-5">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Ban className="h-5 w-5 text-[#D62828]" />
                <h3 className="font-serif text-lg font-extrabold text-[#2A160B]">
                  Restricted Pairs
                </h3>
              </div>
              <span className="rounded-full bg-rose-100 px-2.5 py-0.5 font-pixel text-xs font-bold text-[#D62828]">
                {restrictedPairs.length}
              </span>
            </div>

            <div className="space-y-2 mt-3">
              {restrictedPairs.map((pair) => (
                <div
                  key={pair.id}
                  className="flex items-center justify-between rounded-xl border-2 border-[#987054]/25 bg-white/80 px-3 py-2 text-xs font-bold text-[#2A160B]"
                >
                  <span>
                    {getName(pair.userA).split(' ')[0]}{' '}
                    <span className="text-[#D62828] mx-1">✕</span>{' '}
                    {getName(pair.userB).split(' ')[0]}
                  </span>
                  {group.status === 'PRE_DRAW' && (
                    <button
                      type="button"
                      onClick={() => onRemoveRestriction(pair.id)}
                      className="rounded-full p-1 text-[#D62828] hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {group.status === 'PRE_DRAW' && (
              <div className="mt-3 pt-3 border-t-2 border-[#987054]/20 flex items-center gap-1.5">
                <select
                  value={newA}
                  onChange={(e) => setNewA(e.target.value)}
                  className="parchment-inset w-full rounded-lg px-2 py-1.5 text-xs font-bold text-[#2A160B]"
                >
                  {activeParticipants.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name.split(' ')[0]}
                    </option>
                  ))}
                </select>
                <span className="text-xs font-extrabold text-[#D62828]">✕</span>
                <select
                  value={newB}
                  onChange={(e) => setNewB(e.target.value)}
                  className="parchment-inset w-full rounded-lg px-2 py-1.5 text-xs font-bold text-[#2A160B]"
                >
                  {activeParticipants.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name.split(' ')[0]}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => onAddRestriction(newA, newB)}
                  className="btn-rpg btn-cream rounded-lg p-1.5"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Impossible Constraint Test Warning Modal */}
      {impossibleModalError && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B132B]/80 p-4 backdrop-blur-sm">
          <div className="parchment-card relative w-full max-w-md rounded-[26px] p-6">
            <button
              type="button"
              onClick={() => setImpossibleModalError(null)}
              className="absolute right-4 top-4 rounded-full border-2 border-[#987054] bg-white p-1 text-[#2A160B]"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-[#D62828] mb-2">
              <AlertTriangle className="h-6 w-6" />
              <span className="font-pixel text-xs font-bold uppercase">
                Impossible Constraint Set Blocked
              </span>
            </div>
            <h3 className="font-serif text-xl font-extrabold text-[#2A160B]">
              Draw Engine Safety Check
            </h3>
            <p className="mt-2 text-sm font-semibold text-[#4A2C2A] leading-relaxed">
              {impossibleModalError}
            </p>
            <p className="mt-2 rounded-xl bg-amber-100 border border-amber-400 p-2.5 text-xs font-bold text-[#2A160B]">
              Zero partial assignments were written. The organiser is prompted to relax at least one restriction before re-running.
            </p>
            <button
              type="button"
              onClick={() => setImpossibleModalError(null)}
              className="btn-rpg btn-crimson mt-4 w-full rounded-xl py-2.5 font-pixel text-sm font-bold"
            >
              Close Safety Check
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
