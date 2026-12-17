import React, { useState } from 'react';
import {
  Send,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  UserMinus,
  AlertTriangle,
  RotateCcw,
  BellRing,
  ArrowRight,
} from 'lucide-react';
import { GroupState, Participant, ScreenId } from '../services/mockData';
import {
  DropoutResult,
  GroupProgressView,
  MyAssignmentView,
} from '../services/mockBackend';
import IndiaSleighMap, { CityMarkerData } from '../components/IndiaSleighMap';
import CartoonAvatar from '../components/CartoonAvatar';

interface LiveMapScreenProps {
  group: GroupState;
  participants: Participant[];
  currentUser: Participant | null;
  myAssignment: MyAssignmentView | null;
  progress: GroupProgressView;
  cityMarkers: CityMarkerData[];
  lastDropoutResult: (DropoutResult & { droppedName?: string; affectedNames?: string[] }) | null;
  onMarkDispatched: () => Promise<void>;
  onExecuteDropout: (userId: string) => Promise<void>;
  onResetGroupDemo: () => void;
  onPlayBells: () => void;
  onNavigate: (screen: ScreenId) => void;
}

export default function LiveMapScreen({
  group,
  participants,
  currentUser,
  myAssignment,
  progress,
  cityMarkers,
  lastDropoutResult,
  onMarkDispatched,
  onExecuteDropout,
  onResetGroupDemo,
  onPlayBells,
  onNavigate,
}: LiveMapScreenProps) {
  const activeParticipants = participants.filter((p) => p.status !== 'DROPPED');
  const [targetUserId, setTargetUserId] = useState<string>(
    currentUser?.id && activeParticipants.some((p) => p.id === currentUser.id)
      ? currentUser.id
      : activeParticipants[1]?.id ?? activeParticipants[0]?.id ?? ''
  );
  const [confirmOpen, setConfirmOpen] = useState(false);

  const effectiveTargetId = activeParticipants.some((p) => p.id === targetUserId)
    ? targetUserId
    : activeParticipants[0]?.id ?? '';
  const selectedParticipant = activeParticipants.find((p) => p.id === effectiveTargetId);

  const transitPct =
    progress.totalActive > 0
      ? Math.round((progress.dispatchedCount / progress.totalActive) * 100)
      : 0;

  return (
    <div className="space-y-7 pb-16">
      {/* Top Progress & Dispatch Header */}
      <div className="wood-panel rounded-[28px] p-5 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FFD166] px-3 py-0.5 font-pixel text-xs font-bold text-[#2A160B]">
                <MapPin className="h-3.5 w-3.5" />
                REAL-TIME INDIA SLEIGH RADAR
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#0B132B] border border-[#FFD166]/45 px-3 py-0.5 font-pixel text-[11px] font-bold text-[#FFD166]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Zero Pairing Leaks
              </span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-extrabold text-[#FFD166]">
              {group.name} — Live Gift Journeys
            </h1>
            <p className="mt-1 text-xs sm:text-sm font-medium text-[#F4E8D2]/90">
              Click any pulsing city pin to inspect gift preparation status and watch dispatched sleighs fly continuously across India.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="parchment-card min-w-[240px] rounded-2xl px-4 py-3">
              <div className="flex items-center justify-between font-pixel text-xs font-bold text-[#2A160B] mb-1.5">
                <span>
                  {progress.dispatchedCount} / {progress.totalActive} Gifts In Transit
                </span>
                <span className="text-[#2D6A4F]">{transitPct}%</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full border-2 border-[#2A160B] bg-amber-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#FB8500] via-[#FFD166] to-[#2D6A4F] transition-all duration-500"
                  style={{ width: `${Math.max(transitPct, 6)}%` }}
                />
              </div>
            </div>

            {!currentUser ? (
              <button
                type="button"
                onClick={() => onNavigate('auth')}
                className="btn-rpg btn-gold rounded-2xl px-5 py-3.5 font-pixel text-sm font-bold"
              >
                Sign In to Dispatch
              </button>
            ) : group.status !== 'DRAW_COMPLETED' ? (
              <button
                type="button"
                onClick={() => onNavigate('lobby')}
                className="btn-rpg btn-cream rounded-2xl px-4 py-3 font-pixel text-xs font-bold"
              >
                Run Draw in Lobby First
              </button>
            ) : myAssignment?.shipped ? (
              <div className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-[#FFD166] bg-[#2D6A4F] px-5 py-3.5 font-pixel text-sm font-bold text-white shadow-rpg-sm">
                <CheckCircle2 className="h-5 w-5 text-[#FFD166]" />
                <span>Your Sleigh Is Airborne!</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={async () => {
                  onPlayBells();
                  await onMarkDispatched();
                }}
                className="btn-rpg btn-crimson inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3.5 font-pixel text-sm font-bold"
              >
                <Send className="h-4 w-4" />
                <span>Mark My Gift as Dispatched 🛷</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Interactive Leaflet Map + City Telemetry Sidebar */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        <div className="lg:col-span-3 parchment-card rounded-[26px] p-3 sm:p-4">
          <IndiaSleighMap
            variant="full"
            cityMarkers={cityMarkers}
            sleighRoutes={progress.sleighRoutes}
            heightClass="h-[460px] sm:h-[520px]"
          />
        </div>

        <div className="parchment-card rounded-[26px] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="h-5 w-5 text-[#D62828]" />
              <h2 className="font-serif text-xl font-extrabold text-[#2A160B]">
                Live Telemetry
              </h2>
            </div>

            <div className="space-y-2.5 max-h-[410px] overflow-y-auto pr-1">
              {activeParticipants.map((p) => {
                const cityEntry = cityMarkers.find((c) => c.cityName === p.city);
                const statusEntry = cityEntry?.participants.find((cp) => cp.id === p.id);
                const stage = statusEntry?.deliveryStage ?? 'PREPARING';

                return (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-2 rounded-2xl border-2 border-[#987054]/25 bg-white/85 p-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CartoonAvatar avatarId={p.avatar} size={36} />
                      <div className="min-w-0">
                        <p className="truncate font-serif text-sm font-extrabold text-[#2A160B]">
                          {p.name}
                        </p>
                        <p className="text-[11px] font-bold text-[#987054]">{p.city}</p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 font-pixel text-[10px] font-bold border ${
                        stage === 'DELIVERED'
                          ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
                          : stage === 'DISPATCHED'
                            ? 'bg-amber-100 text-amber-900 border-amber-400'
                            : 'bg-rose-100 text-rose-900 border-rose-300'
                      }`}
                    >
                      {stage === 'DELIVERED'
                        ? 'Delivered ✓'
                        : stage === 'DISPATCHED'
                          ? 'Dispatched 🛷'
                          : 'Preparing 🎁'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="mt-4 rounded-xl border border-[#987054]/30 bg-white/70 p-2.5 text-[11px] font-semibold text-[#4A2C2A]">
            Sleighs animate continuously along curved routes without exposing private sender-recipient pairings.
          </p>
        </div>
      </div>

      {/* REINDEER CONTROL CENTRE: DROPOUT MANAGEMENT */}
      <section
        id="dropout-control-centre"
        className="wood-panel rounded-[28px] p-5 sm:p-7 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D62828] px-3 py-0.5 font-pixel text-xs font-bold text-white">
              <AlertTriangle className="h-3.5 w-3.5" />
              REINDEER CONTROL CENTRE • DROPOUT RESILIENCE
            </span>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-extrabold text-[#FFD166]">
              Minimum-Change Dropout Reassignment
            </h2>
            <p className="mt-1 text-xs sm:text-sm font-medium text-[#F4E8D2]/90">
              If a participant leaves mid-exchange, Santa splices <span className="font-pixel text-[#FFD166]">A → B → C</span> into <span className="font-pixel text-[#FFD166]">A → C</span> while respecting restricted pairs and notifying only affected Santas.
            </p>
          </div>

          <button
            type="button"
            onClick={onResetGroupDemo}
            className="btn-rpg btn-cream inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-pixel text-xs font-bold"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restore Full Roster</span>
          </button>
        </div>

        <div className="parchment-card rounded-[22px] p-5">
          {group.status !== 'DRAW_COMPLETED' ? (
            <p className="text-center text-sm font-bold text-[#4A2C2A] py-2">
              Run the Secret Santa draw in the Lobby first to test post-draw dropout reassignment.
            </p>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="flex-1">
                <label className="block font-pixel text-xs font-bold uppercase text-[#4A2C2A] mb-1.5">
                  Simulate Participant Dropout
                </label>
                <select
                  value={effectiveTargetId}
                  onChange={(e) => setTargetUserId(e.target.value)}
                  className="parchment-inset w-full rounded-xl px-4 py-3 text-sm font-bold text-[#2A160B] focus:outline-none"
                >
                  {activeParticipants.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.city}){currentUser?.id === p.id ? ' — You' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                disabled={!selectedParticipant || activeParticipants.length < 3}
                onClick={() => setConfirmOpen(true)}
                className="btn-rpg btn-crimson inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3 font-pixel text-sm sm:text-base font-bold disabled:opacity-50"
              >
                <UserMinus className="h-5 w-5" />
                <span>Simulate Dropout &amp; Stitch Chain</span>
              </button>
            </div>
          )}

          {lastDropoutResult && (
            <div className="mt-5 border-t-2 border-[#987054]/25 pt-4">
              {lastDropoutResult.ok ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-serif text-lg font-extrabold text-[#2D6A4F]">
                      <CheckCircle2 className="h-5 w-5" />
                      Reassignment Complete ({lastDropoutResult.strategy})
                    </span>
                    <span className="rounded-full bg-emerald-100 border border-emerald-400 px-3 py-0.5 font-pixel text-xs font-bold text-emerald-900">
                      {lastDropoutResult.changedCount} Affected • {lastDropoutResult.unaffectedCount} Preserved
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-[#4A2C2A]">
                    {lastDropoutResult.droppedName} departed. {lastDropoutResult.auditSummary}
                  </p>
                  <div className="flex items-center gap-2 rounded-xl bg-amber-100 border border-amber-400 px-3.5 py-2 text-xs font-bold text-[#2A160B]">
                    <BellRing className="h-4 w-4 shrink-0 text-[#FB8500]" />
                    <span>
                      Bell alert dispatched ONLY to affected Santa(s):{' '}
                      {lastDropoutResult.affectedNames?.join(', ')}.
                    </span>
                  </div>
                </div>
              ) : (
                <p className="text-sm font-bold text-[#D62828]">{lastDropoutResult.error}</p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Dropout Confirmation Modal */}
      {confirmOpen && selectedParticipant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B132B]/80 p-4 backdrop-blur-sm">
          <div className="parchment-card w-full max-w-md rounded-[26px] p-6">
            <span className="font-pixel text-xs font-bold uppercase text-[#D62828]">
              Reindeer Control Centre
            </span>
            <h3 className="mt-1 font-serif text-2xl font-extrabold text-[#2A160B]">
              Remove {selectedParticipant.name}?
            </h3>
            <p className="mt-2 text-xs sm:text-sm font-medium text-[#4A2C2A] leading-relaxed">
              The reassignment engine will splice the chain around {selectedParticipant.name}, preserve unaffected Santas, and notify only affected participants.
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="btn-rpg btn-cream rounded-xl px-4 py-2 font-pixel text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  await onExecuteDropout(effectiveTargetId);
                  setConfirmOpen(false);
                }}
                className="btn-rpg btn-crimson inline-flex items-center gap-1.5 rounded-xl px-5 py-2 font-pixel text-xs sm:text-sm font-bold"
              >
                <span>Run Stitch</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
