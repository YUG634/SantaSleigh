import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';
import {
  AssignmentRecord,
  AvatarId,
  DemoPresetId,
  GroupState,
  INDIAN_CITIES,
  INITIAL_ASSIGNMENTS,
  INITIAL_GROUP,
  INITIAL_NOTIFICATIONS,
  INITIAL_PARTICIPANTS,
  INITIAL_RESTRICTIONS,
  NotificationItem,
  Participant,
  RestrictedPair,
  ScreenId,
  WishlistItem,
} from './services/mockData';
import {
  DropoutResult,
  getGroupProgressSync,
  getMyAssignmentSync,
  mockBackend,
} from './services/mockBackend';
import { soundFx } from './utils/soundFx';
import SnowfallOverlay from './components/SnowfallOverlay';
import Navbar from './components/Navbar';
import DemoControlBar from './components/DemoControlBar';
import { CityMarkerData } from './components/IndiaSleighMap';
import LandingScreen from './screens/LandingScreen';
import AuthScreen from './screens/AuthScreen';
import CreatePartyScreen from './screens/CreatePartyScreen';
import JoinPartyScreen from './screens/JoinPartyScreen';
import LobbyScreen from './screens/LobbyScreen';
import WishlistScreen from './screens/WishlistScreen';
import MysteryVaultScreen from './screens/MysteryVaultScreen';
import LiveMapScreen from './screens/LiveMapScreen';

export default function App() {
  const [activeScreen, setActiveScreen] = useState<ScreenId>('landing');
  const [activePreset, setActivePreset] = useState<DemoPresetId>('participant_locked');

  const [group, setGroup] = useState<GroupState>(INITIAL_GROUP);
  const [participants, setParticipants] = useState<Participant[]>(INITIAL_PARTICIPANTS);
  const [restrictedPairs, setRestrictedPairs] = useState<RestrictedPair[]>(INITIAL_RESTRICTIONS);
  const [assignments, setAssignments] =
    useState<Record<string, AssignmentRecord>>(INITIAL_ASSIGNMENTS);
  const [currentUserId, setCurrentUserId] = useState<string | null>('u-rohan');

  const [snowEnabled, setSnowEnabled] = useState(true);
  const [audioMuted, setAudioMuted] = useState(true);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [drawError, setDrawError] = useState('');
  const [lastDropoutResult, setLastDropoutResult] = useState<
    (DropoutResult & { droppedName?: string; affectedNames?: string[] }) | null
  >(null);
  const [toast, setToast] = useState<{ id: number; title: string; message: string } | null>(null);

  const showToast = (title: string, message: string) => {
    const id = Date.now();
    setToast({ id, title, message });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 4400);
  };

  const currentUser = useMemo(
    () => participants.find((p) => p.id === currentUserId) ?? null,
    [participants, currentUserId]
  );

  const myAssignment = useMemo(
    () => getMyAssignmentSync(group.status, participants, assignments, currentUserId),
    [group.status, participants, assignments, currentUserId]
  );

  const progress = useMemo(
    () => getGroupProgressSync(group.status, participants, assignments, INDIAN_CITIES),
    [group.status, participants, assignments]
  );

  const cityMarkers = useMemo<CityMarkerData[]>(() => {
    const map = new Map<string, CityMarkerData>();
    for (const p of participants) {
      if (p.status === 'DROPPED') continue;
      const cityMeta = INDIAN_CITIES[p.city];
      if (!cityMeta) continue;
      if (!map.has(p.city)) {
        map.set(p.city, {
          cityName: p.city,
          coords: cityMeta.coords,
          participants: [],
        });
      }
      const rec = group.status === 'DRAW_COMPLETED' ? assignments[p.id] : undefined;
      map.get(p.city)!.participants.push({
        id: p.id,
        name: p.name,
        shipped: Boolean(rec?.shipped),
        deliveryStage: rec?.deliveryStage ?? 'PREPARING',
      });
    }
    return Array.from(map.values());
  }, [participants, assignments, group.status]);

  const handleToggleAudio = () => {
    const nextMuted = !audioMuted;
    setAudioMuted(nextMuted);
    soundFx.setMuted(nextMuted);
    if (!nextMuted) soundFx.playGiftPop();
  };

  // Floating Demo Control Bar Switcher
  const handleSelectPreset = (presetId: DemoPresetId) => {
    setActivePreset(presetId);
    setDrawError('');

    if (presetId === 'visitor') {
      setCurrentUserId(null);
      setActiveScreen('landing');
      showToast('Visitor Mode', 'Exploring the Snowy Village Landing Page before sign-in.');
    } else if (presetId === 'organizer_pre') {
      setParticipants(INITIAL_PARTICIPANTS);
      setRestrictedPairs(INITIAL_RESTRICTIONS);
      setGroup({ ...INITIAL_GROUP, status: 'PRE_DRAW', drawVersion: 0 });
      setAssignments({});
      setCurrentUserId('u-ayush');
      setLastDropoutResult(null);
      setActiveScreen('lobby');
      showToast('Organiser (Pre-Draw)', 'Signed in as Ayush Patel. Ready to run the draw!');
    } else if (presetId === 'participant_locked') {
      setParticipants(INITIAL_PARTICIPANTS);
      setRestrictedPairs(INITIAL_RESTRICTIONS);
      setGroup(INITIAL_GROUP);
      setAssignments(INITIAL_ASSIGNMENTS);
      setCurrentUserId('u-rohan');
      setLastDropoutResult(null);
      setActiveScreen('reveal');
      showToast('Locked 3D Gift Box', 'Signed in as Rohan Verma. Unwrap your secret match!');
    } else if (presetId === 'participant_revealed') {
      setParticipants(INITIAL_PARTICIPANTS);
      setRestrictedPairs(INITIAL_RESTRICTIONS);
      setGroup(INITIAL_GROUP);
      setAssignments(INITIAL_ASSIGNMENTS);
      setCurrentUserId('u-diya');
      setLastDropoutResult(null);
      setActiveScreen('reveal');
      showToast('Revealed Match', 'Signed in as Diya Reddy with 3D box & sleigh flight!');
    } else if (presetId === 'dropout_sim') {
      setParticipants(INITIAL_PARTICIPANTS);
      setRestrictedPairs(INITIAL_RESTRICTIONS);
      setGroup(INITIAL_GROUP);
      setAssignments(INITIAL_ASSIGNMENTS);
      setCurrentUserId('u-ayush');
      setLastDropoutResult(null);
      setActiveScreen('map');
      showToast('Dropout Simulation', 'Scroll to Reindeer Control Centre to simulate a dropout!');
    }
  };

  const handleSignInUser = (userId: string) => {
    setCurrentUserId(userId);
    const u = participants.find((p) => p.id === userId);
    soundFx.playGiftPop();
    setActiveScreen('lobby');
    showToast('Welcome to the Cabin!', `Signed in as ${u?.name ?? 'Adventurer'}.`);
  };

  const handleRegisterMockUser = (name: string, email: string) => {
    const newId = `u-${Date.now()}`;
    const newUser: Participant = {
      id: newId,
      name,
      email,
      city: 'Pune',
      avatar: 'gingerbread',
      role: 'PARTICIPANT',
      status: 'ACTIVE',
      online: true,
      wishlist: [
        { id: `w-${Date.now()}-1`, title: 'Warm Cinnamon Hot Chocolate Set', price: 499, note: 'Cozy winter favorite', url: '', picked: false },
        { id: `w-${Date.now()}-2`, title: 'Pocket Hardcover Journal', price: 399, note: 'Dotted grid', url: '', picked: false },
        { id: `w-${Date.now()}-3`, title: 'Festive Fairy String Lights', price: 350, note: 'Warm yellow', url: '', picked: false },
      ],
    };
    setParticipants((prev) => [...prev, newUser]);
    setCurrentUserId(newId);
    soundFx.playGiftPop();
    setActiveScreen('wishlist');
    showToast('Account Created!', `Welcome ${name}! Pick your city & wishlist tags.`);
  };

  const handleCreateParty = async (payload: {
    name: string;
    budget: number;
    deadline: string;
    restrictedPairs: RestrictedPair[];
  }) => {
    const res = await mockBackend.createGroup({
      ...payload,
      organizerId: currentUserId ?? 'u-ayush',
    });
    setGroup(res.group);
    setRestrictedPairs(res.restrictedPairs);
    setAssignments({});
    if (!currentUserId) setCurrentUserId('u-ayush');
    soundFx.playGiftPop();
    showToast('Party Created!', `"${res.group.name}" is ready with code ${res.group.inviteCode}.`);
  };

  const handleJoinParty = async (code: string) => {
    const res = await mockBackend.joinGroup(code, group, participants, currentUserId);
    if (!res.ok) {
      showToast('Code Not Found', res.error ?? 'Check your invite code and try again.');
      return;
    }
    if (!currentUserId && res.assignedUserId) {
      setCurrentUserId(res.assignedUserId);
    }
    soundFx.playGiftPop();
    setActiveScreen('lobby');
    showToast('Joined Party Lobby!', `Welcome to ${group.name}!`);
  };

  const handleSaveProfile = async (updates: {
    name: string;
    city: string;
    avatar: AvatarId;
    wishlist: WishlistItem[];
  }) => {
    if (!currentUserId) return;
    await mockBackend.updateProfile(currentUserId, updates);
    setParticipants((prev) =>
      prev.map((p) => (p.id === currentUserId ? { ...p, ...updates } : p))
    );
    soundFx.playGiftPop();
  };

  const handleAddRestriction = (userA: string, userB: string) => {
    if (!userA || !userB || userA === userB) {
      setDrawError('Select two different participants for a restricted pair.');
      return;
    }
    const exists = restrictedPairs.some(
      (p) => (p.userA === userA && p.userB === userB) || (p.userA === userB && p.userB === userA)
    );
    if (exists) {
      setDrawError('That pair is already restricted.');
      return;
    }
    setDrawError('');
    setRestrictedPairs((prev) => [...prev, { id: `res-${Date.now()}`, userA, userB }]);
  };

  const handleRemoveRestriction = (id: string) => {
    setDrawError('');
    setRestrictedPairs((prev) => prev.filter((p) => p.id !== id));
  };

  const handleRunDraw = async () => {
    soundFx.playDrawShuffle();
    const res = await mockBackend.runDraw(participants, restrictedPairs);
    if (!res.ok) {
      setDrawError(res.error);
      return;
    }
    setDrawError('');
    setAssignments(res.assignments);
    setGroup((prev) => ({
      ...prev,
      status: 'DRAW_COMPLETED',
      drawVersion: prev.drawVersion + 1,
    }));
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        type: 'DRAW',
        title: '3D Mystery Vault Unlocked!',
        message: 'Every participant now has a glowing 3D gift box ready to unwrap.',
        timestamp: 'Just now',
        read: false,
      },
      ...prev,
    ]);
    soundFx.playSleighBells();
    showToast('Draw Complete! ✨', 'All Secret Santa matches are sealed.');
  };

  const handleResetToPreDraw = () => {
    setGroup((prev) => ({ ...prev, status: 'PRE_DRAW' }));
    setAssignments({});
    setDrawError('');
    setLastDropoutResult(null);
    showToast('Pre-Draw Reset', 'Adjust restrictions and re-run the draw anytime.');
  };

  const handleRevealGift = () => {
    if (!currentUserId || !assignments[currentUserId]) return;
    setAssignments((prev) => ({
      ...prev,
      [currentUserId]: {
        ...prev[currentUserId],
        revealed: true,
        updatedAt: new Date().toISOString(),
      },
    }));
    setActivePreset('participant_revealed');
  };

  const handleToggleWishlistPicked = (recipientId: string, itemId: string) => {
    setParticipants((prev) =>
      prev.map((p) =>
        p.id === recipientId
          ? {
              ...p,
              wishlist: p.wishlist.map((w) =>
                w.id === itemId ? { ...w, picked: !w.picked } : w
              ),
            }
          : p
      )
    );
    soundFx.playGiftPop();
  };

  const handleMarkDispatched = async () => {
    if (!currentUserId || !assignments[currentUserId]) return;
    const res = await mockBackend.markShipped(assignments, currentUserId);
    if (!res.ok || !res.updatedRecord) return;

    setAssignments((prev) => ({
      ...prev,
      [currentUserId]: res.updatedRecord!,
    }));
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        type: 'SLEIGH',
        title: 'Sleigh Launched!',
        message: `${currentUser?.name ?? 'A Santa'} dispatched a gift from ${currentUser?.city}!`,
        timestamp: 'Just now',
        read: false,
      },
      ...prev,
    ]);
    showToast('Sleigh Airborne! 🛷', `Your sleigh from ${currentUser?.city} is now flying on the India Map!`);
  };

  const handleExecuteDropout = async (droppedUserId: string) => {
    const droppedUser = participants.find((p) => p.id === droppedUserId);
    const res = await mockBackend.handleDropout(
      participants,
      assignments,
      droppedUserId,
      restrictedPairs
    );
    if (!res.ok || !res.assignments) {
      setLastDropoutResult(res);
      return;
    }

    const affectedNames = (res.affectedGiverIds ?? []).map(
      (id) => participants.find((p) => p.id === id)?.name ?? id
    );

    setParticipants((prev) =>
      prev.map((p) => (p.id === droppedUserId ? { ...p, status: 'DROPPED', online: false } : p))
    );
    setAssignments(res.assignments);
    setGroup((prev) => ({ ...prev, drawVersion: prev.drawVersion + 1 }));
    setLastDropoutResult({
      ...res,
      droppedName: droppedUser?.name ?? 'Participant',
      affectedNames,
    });

    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        type: 'REASSIGN',
        title: `Private Alert (${affectedNames.join(', ')})`,
        message: `${droppedUser?.name} dropped out. ${res.changedCount} Santa assignment(s) stitched; ${res.unaffectedCount} unaffected kept intact.`,
        timestamp: 'Just now',
        read: false,
      },
      ...prev,
    ]);
    soundFx.playSleighBells();
    showToast('Chain Stitched!', `${res.changedCount} affected • ${res.unaffectedCount} preserved.`);
  };

  const handleResetGroupDemo = () => {
    setParticipants(INITIAL_PARTICIPANTS);
    setRestrictedPairs(INITIAL_RESTRICTIONS);
    setAssignments(INITIAL_ASSIGNMENTS);
    setGroup(INITIAL_GROUP);
    setLastDropoutResult(null);
    setDrawError('');
    showToast('Roster Restored', 'All 7 participants and active sleighs restored.');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0B132B] via-[#1C2541] to-[#0B132B] text-[#F8F7F1] flex flex-col">
      <SnowfallOverlay enabled={snowEnabled} density={34} />

      <Navbar
        activeScreen={activeScreen}
        onNavigate={setActiveScreen}
        currentUser={currentUser}
        groupName={group.name}
        audioMuted={audioMuted}
        onToggleAudio={handleToggleAudio}
        snowEnabled={snowEnabled}
        onToggleSnow={() => setSnowEnabled((v) => !v)}
        notifications={notifications}
        onMarkNotificationsRead={() =>
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
        }
        onSignOut={() => {
          setCurrentUserId(null);
          setActivePreset('visitor');
          setActiveScreen('landing');
        }}
        transparentOverlay={activeScreen === 'landing'}
      />

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14 }}
            className="fixed bottom-4 left-4 z-50 w-[calc(100%-2rem)] max-w-sm"
          >
            <div className="parchment-card flex items-start justify-between gap-3 rounded-2xl px-4 py-3">
              <div className="flex items-start gap-2.5">
                <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[#D62828]" />
                <div>
                  <p className="font-serif text-sm font-extrabold text-[#2A160B]">{toast.title}</p>
                  <p className="text-xs font-semibold text-[#4A2C2A]">{toast.message}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setToast(null)}
                className="rounded-full p-1 text-[#987054] hover:bg-amber-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 pt-6 sm:px-6">
        {activeScreen === 'landing' && (
          <LandingScreen
            group={group}
            participants={participants}
            progress={progress}
            cityMarkers={cityMarkers}
            onNavigate={setActiveScreen}
            onQuickJoin={handleJoinParty}
            onEnterDemoLobby={() => {
              if (!currentUserId) setCurrentUserId('u-ayush');
              setActiveScreen('lobby');
            }}
            onPreviewReveal={() => {
              if (!currentUserId) setCurrentUserId('u-rohan');
              setActiveScreen('reveal');
            }}
          />
        )}

        {activeScreen === 'auth' && (
          <AuthScreen
            participants={participants}
            onSignInUser={handleSignInUser}
            onRegisterMockUser={handleRegisterMockUser}
          />
        )}

        {activeScreen === 'create' && (
          <CreatePartyScreen
            group={group}
            participants={participants}
            restrictedPairs={restrictedPairs}
            onCreateParty={handleCreateParty}
            onNavigate={setActiveScreen}
          />
        )}

        {activeScreen === 'join' && (
          <JoinPartyScreen
            group={group}
            participants={participants}
            onJoinConfirmed={handleJoinParty}
          />
        )}

        {activeScreen === 'lobby' && (
          <LobbyScreen
            group={group}
            participants={participants}
            restrictedPairs={restrictedPairs}
            currentUser={currentUser}
            drawError={drawError}
            onRunDraw={handleRunDraw}
            onResetToPreDraw={handleResetToPreDraw}
            onAddRestriction={handleAddRestriction}
            onRemoveRestriction={handleRemoveRestriction}
            onNavigate={setActiveScreen}
          />
        )}

        {activeScreen === 'wishlist' && (
          <WishlistScreen
            currentUser={currentUser}
            groupBudget={group.budget}
            onSaveProfile={handleSaveProfile}
            onNavigate={setActiveScreen}
          />
        )}

        {(activeScreen === 'locked' || activeScreen === 'reveal') && (
          <MysteryVaultScreen
            group={group}
            currentUser={currentUser}
            myAssignment={myAssignment}
            onRevealGift={handleRevealGift}
            onToggleWishlistPicked={handleToggleWishlistPicked}
            onMarkDispatched={handleMarkDispatched}
            onPlayBells={() => soundFx.playSleighBells()}
            onNavigate={setActiveScreen}
          />
        )}

        {activeScreen === 'map' && (
          <LiveMapScreen
            group={group}
            participants={participants}
            currentUser={currentUser}
            myAssignment={myAssignment}
            progress={progress}
            cityMarkers={cityMarkers}
            lastDropoutResult={lastDropoutResult}
            onMarkDispatched={handleMarkDispatched}
            onExecuteDropout={handleExecuteDropout}
            onResetGroupDemo={handleResetGroupDemo}
            onPlayBells={() => soundFx.playSleighBells()}
            onNavigate={setActiveScreen}
          />
        )}
      </main>

      <footer className="relative z-10 border-t border-[#987054]/40 bg-[#070D1F]/90 py-5 pb-16 text-center text-xs font-semibold text-[#F4E8D2]/75">
        Santa&apos;s Sleigh • Winter Hacks 2026 | WeMakeDevs × AWS Prototype (Mock Service Layer Ready for Cognito, API Gateway &amp; DynamoDB)
      </footer>

      <DemoControlBar activePreset={activePreset} onSelectPreset={handleSelectPreset} />
    </div>
  );
}
