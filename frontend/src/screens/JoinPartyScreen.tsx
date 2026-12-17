import React, { useState } from 'react';
import { KeyRound, Users, IndianRupee, Calendar, Crown, ArrowRight, CheckCircle2 } from 'lucide-react';
import { GroupState, Participant } from '../services/mockData';
import { mockBackend } from '../services/mockBackend';

interface JoinPartyScreenProps {
  group: GroupState;
  participants: Participant[];
  onJoinConfirmed: (code: string) => Promise<void>;
}

export default function JoinPartyScreen({
  group,
  participants,
  onJoinConfirmed,
}: JoinPartyScreenProps) {
  const [code, setCode] = useState(group.inviteCode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState<{
    group: GroupState;
    organizerName: string;
    memberCount: number;
  } | null>({
    group,
    organizerName:
      participants.find((p) => p.id === group.organizerId)?.name ?? 'Ayush Patel',
    memberCount: participants.filter((p) => p.status !== 'DROPPED').length,
  });

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await mockBackend.previewGroupByCode(code, group, participants);
    setLoading(false);
    if (!res.ok || !res.group) {
      setPreview(null);
      setError(res.error ?? 'Party not found.');
      return;
    }
    setPreview({
      group: res.group,
      organizerName: res.organizerName ?? 'Ayush Patel',
      memberCount: res.memberCount ?? 7,
    });
  };

  return (
    <div className="mx-auto max-w-3xl pb-16 space-y-6">
      <div className="wood-panel rounded-[28px] p-6 sm:p-8">
        <span className="inline-block rounded-full bg-[#FFD166] px-3 py-1 font-pixel text-xs font-bold text-[#2A160B]">
          VILLAGE WELCOME BOARD
        </span>
        <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-extrabold text-[#FFD166]">
          Join a Christmas Party
        </h1>
        <p className="mt-1 text-xs sm:text-sm font-medium text-[#F4E8D2]/90">
          Enter your invitation code (try <span className="font-pixel text-[#FFD166]">{group.inviteCode}</span>) to inspect the party card and step inside.
        </p>

        <form onSubmit={handleLookup} className="mt-5 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#987054]" />
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="SANTA-2026-XMAS"
              className="parchment-inset w-full rounded-xl py-3 pl-10 pr-4 font-pixel text-base font-bold tracking-wider text-[#2A160B] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-rpg btn-gold rounded-xl px-6 py-3 font-pixel text-sm font-bold"
          >
            {loading ? 'Searching...' : 'Find Party'}
          </button>
        </form>

        {error && (
          <p className="mt-3 rounded-xl border-2 border-[#D62828] bg-rose-950/70 px-4 py-2 text-xs font-bold text-rose-200">
            {error}
          </p>
        )}
      </div>

      {preview && (
        <div className="parchment-card rounded-[26px] border-[4px] border-[#FFD166] p-6 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#987054]/25 pb-4">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#2D6A4F] px-3 py-0.5 font-pixel text-xs font-bold text-white">
                <CheckCircle2 className="h-3.5 w-3.5" />
                INVITE VERIFIED
              </span>
              <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-extrabold text-[#2A160B]">
                {preview.group.name}
              </h2>
            </div>
            <span className="rounded-xl border-2 border-[#987054] bg-[#FFD166]/45 px-3.5 py-1.5 font-pixel text-sm font-bold text-[#2A160B]">
              {preview.group.inviteCode}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border-2 border-[#987054]/30 bg-white/80 p-3">
              <p className="flex items-center gap-1 text-[10px] font-extrabold uppercase text-[#987054]">
                <Crown className="h-3.5 w-3.5 text-[#FB8500]" />
                Organiser
              </p>
              <p className="mt-1 font-pixel text-sm font-bold text-[#2A160B]">
                {preview.organizerName}
              </p>
            </div>
            <div className="rounded-2xl border-2 border-[#987054]/30 bg-white/80 p-3">
              <p className="flex items-center gap-1 text-[10px] font-extrabold uppercase text-[#987054]">
                <Users className="h-3.5 w-3.5 text-[#2D6A4F]" />
                Members
              </p>
              <p className="mt-1 font-pixel text-sm font-bold text-[#2A160B]">
                {preview.memberCount} Active
              </p>
            </div>
            <div className="rounded-2xl border-2 border-[#987054]/30 bg-white/80 p-3">
              <p className="flex items-center gap-1 text-[10px] font-extrabold uppercase text-[#987054]">
                <IndianRupee className="h-3.5 w-3.5 text-[#D62828]" />
                Budget
              </p>
              <p className="mt-1 font-pixel text-sm font-bold text-[#2A160B]">
                ₹{preview.group.budget.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="rounded-2xl border-2 border-[#987054]/30 bg-white/80 p-3">
              <p className="flex items-center gap-1 text-[10px] font-extrabold uppercase text-[#987054]">
                <Calendar className="h-3.5 w-3.5 text-[#263B57]" />
                Exchange Date
              </p>
              <p className="mt-1 font-pixel text-sm font-bold text-[#2A160B]">
                {preview.group.deadline}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onJoinConfirmed(preview.group.inviteCode)}
            className="btn-rpg btn-crimson mt-6 flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 font-pixel text-base font-bold"
          >
            <span>Join This Christmas Party</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </div>
  );
}
