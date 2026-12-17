import React, { useState } from 'react';
import {
  Sparkles,
  Copy,
  Check,
  Calendar,
  IndianRupee,
  Ban,
  Plus,
  Trash2,
  ArrowRight,
} from 'lucide-react';
import { GroupState, Participant, RestrictedPair, ScreenId } from '../services/mockData';
import CartoonAvatar from '../components/CartoonAvatar';

interface CreatePartyScreenProps {
  group: GroupState;
  participants: Participant[];
  restrictedPairs: RestrictedPair[];
  onCreateParty: (payload: {
    name: string;
    budget: number;
    deadline: string;
    restrictedPairs: RestrictedPair[];
  }) => Promise<void>;
  onNavigate: (screen: ScreenId) => void;
}

export default function CreatePartyScreen({
  group,
  participants,
  restrictedPairs,
  onCreateParty,
  onNavigate,
}: CreatePartyScreenProps) {
  const [name, setName] = useState(group.name);
  const [budget, setBudget] = useState<number>(group.budget);
  const [deadline, setDeadline] = useState(group.deadline);
  const [pairs, setPairs] = useState<RestrictedPair[]>(restrictedPairs);
  const [userA, setUserA] = useState(participants[1]?.id ?? 'u-rohan');
  const [userB, setUserB] = useState(participants[2]?.id ?? 'u-priya');
  const [pairError, setPairError] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedCode, setSavedCode] = useState('');
  const [copied, setCopied] = useState(false);

  const activeParticipants = participants.filter((p) => p.status !== 'DROPPED');
  const budgetPresets = [500, 1000, 2000];

  const handleAddRestriction = () => {
    if (userA === userB) {
      setPairError('Please select two different participants.');
      return;
    }
    const exists = pairs.some(
      (p) => (p.userA === userA && p.userB === userB) || (p.userA === userB && p.userB === userA)
    );
    if (exists) {
      setPairError('That pair is already restricted.');
      return;
    }
    setPairError('');
    setPairs((prev) => [
      ...prev,
      { id: `res-${Date.now()}`, userA, userB, label: 'Town Hall Rule' },
    ]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await onCreateParty({
      name: name.trim() || 'Winter Holiday Exchange',
      budget: Number(budget) || 1000,
      deadline: deadline || '2026-12-24',
      restrictedPairs: pairs,
    });
    setSaving(false);
    setSavedCode(group.inviteCode);
  };

  const handleCopyInvite = () => {
    const shareText = `Join "${name}" on Santa's Sleigh! Invite Code: ${group.inviteCode}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareText).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getName = (id: string) => participants.find((p) => p.id === id)?.name ?? id;

  return (
    <div className="mx-auto max-w-4xl pb-16">
      <div className="wood-panel rounded-[28px] p-5 sm:p-8">
        <div className="mb-6">
          <span className="inline-block rounded-full bg-[#FFD166] px-3 py-1 font-pixel text-xs font-bold text-[#2A160B]">
            SANTA&apos;S TOWN HALL
          </span>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-extrabold text-[#FFD166]">
            Create a Christmas Party
          </h1>
          <p className="mt-1 text-xs sm:text-sm font-medium text-[#F4E8D2]/90">
            Configure party budget in INR, exchange date, and exclusion rules before inviting friends.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="parchment-card rounded-[22px] p-5 sm:p-7 space-y-6">
          <div>
            <label className="block font-pixel text-xs font-bold uppercase tracking-wider text-[#4A2C2A] mb-1.5">
              Party Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="parchment-inset w-full rounded-xl px-4 py-3 text-sm font-bold text-[#2A160B] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="block font-pixel text-xs font-bold uppercase tracking-wider text-[#4A2C2A] mb-1.5">
                Gift Budget (INR ₹)
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {budgetPresets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setBudget(preset)}
                    className={`rounded-lg border-2 px-3 py-1 font-pixel text-xs font-bold transition-all ${
                      budget === preset
                        ? 'border-[#2A160B] bg-[#FFD166] text-[#2A160B]'
                        : 'border-[#987054]/40 bg-white/80 text-[#4A2C2A]'
                    }`}
                  >
                    ₹{preset.toLocaleString('en-IN')}
                  </button>
                ))}
              </div>
              <div className="relative">
                <IndianRupee className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#987054]" />
                <input
                  type="number"
                  min={100}
                  max={50000}
                  step={50}
                  required
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="parchment-inset w-full rounded-xl py-2.5 pl-9 pr-4 font-pixel text-base font-bold text-[#2A160B] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-pixel text-xs font-bold uppercase tracking-wider text-[#4A2C2A] mb-1.5">
                Exchange Date
              </label>
              <div className="relative mt-8 sm:mt-[34px]">
                <Calendar className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#987054]" />
                <input
                  type="date"
                  required
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="parchment-inset w-full rounded-xl py-2.5 pl-10 pr-4 text-sm font-bold text-[#2A160B] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Restricted Pairs Builder */}
          <div className="rounded-2xl border-2 border-[#987054]/35 bg-white/75 p-4">
            <div className="flex items-center gap-2 mb-3">
              <Ban className="h-5 w-5 text-[#D62828]" />
              <div>
                <h2 className="font-serif text-base font-extrabold text-[#2A160B]">
                  Restricted Pairs Builder
                </h2>
                <p className="text-xs font-medium text-[#4A2C2A]">
                  Ensure specific pairs (e.g. Rohan cannot draw Priya) are never matched.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={userA}
                onChange={(e) => setUserA(e.target.value)}
                className="parchment-inset flex-1 min-w-[140px] rounded-xl px-3 py-2 text-xs sm:text-sm font-bold text-[#2A160B]"
              >
                {activeParticipants.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.city})
                  </option>
                ))}
              </select>

              <span className="font-pixel text-xs font-bold text-[#D62828] px-1">
                cannot draw
              </span>

              <select
                value={userB}
                onChange={(e) => setUserB(e.target.value)}
                className="parchment-inset flex-1 min-w-[140px] rounded-xl px-3 py-2 text-xs sm:text-sm font-bold text-[#2A160B]"
              >
                {activeParticipants.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.city})
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleAddRestriction}
                className="btn-rpg btn-cream inline-flex items-center gap-1 rounded-xl px-3.5 py-2 font-pixel text-xs font-bold"
              >
                <Plus className="h-4 w-4" />
                <span>Add Rule</span>
              </button>
            </div>

            {pairError && <p className="mt-2 text-xs font-bold text-[#D62828]">{pairError}</p>}

            <div className="mt-3 flex flex-wrap gap-2">
              {pairs.map((pair) => {
                const pA = participants.find((p) => p.id === pair.userA);
                const pB = participants.find((p) => p.id === pair.userB);
                return (
                  <div
                    key={pair.id}
                    className="inline-flex items-center gap-2 rounded-full border-2 border-[#987054] bg-rose-50 pl-2 pr-2.5 py-1 text-xs font-bold text-[#2A160B]"
                  >
                    {pA && <CartoonAvatar avatarId={pA.avatar} size={22} />}
                    <span>{getName(pair.userA).split(' ')[0]}</span>
                    <span className="text-[#D62828] font-extrabold">✕</span>
                    {pB && <CartoonAvatar avatarId={pB.avatar} size={22} />}
                    <span>{getName(pair.userB).split(' ')[0]}</span>
                    <button
                      type="button"
                      onClick={() => setPairs((prev) => prev.filter((x) => x.id !== pair.id))}
                      className="ml-1 rounded-full p-0.5 text-[#D62828] hover:bg-rose-200"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Save & Invite Code Box */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="btn-rpg btn-crimson inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3 font-pixel text-sm sm:text-base font-bold"
            >
              <Sparkles className="h-4 w-4" />
              <span>{saving ? 'Saving Town Hall...' : 'Create Party & Generate Invite'}</span>
            </button>

            <div className="flex items-center gap-2 rounded-2xl border-2 border-[#987054] bg-[#FFD166]/35 px-4 py-2">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#4A2C2A]">
                  Shareable Code
                </p>
                <p className="font-pixel text-sm sm:text-base font-bold text-[#2A160B]">
                  {group.inviteCode}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyInvite}
                className="btn-rpg btn-cream ml-2 inline-flex items-center gap-1 rounded-xl px-3 py-1.5 font-pixel text-xs font-bold"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#2D6A4F]" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {savedCode && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#2D6A4F] bg-emerald-50 p-4">
              <p className="text-xs sm:text-sm font-bold text-emerald-950">
                Party &ldquo;{name}&rdquo; is ready! Share invite code{' '}
                <span className="font-pixel underline">{savedCode}</span> with your circle.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('lobby')}
                className="btn-rpg btn-pine inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-pixel text-xs font-bold"
              >
                <span>Enter Group Lobby</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
