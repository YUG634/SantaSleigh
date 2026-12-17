import React, { useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  Lock,
  MapPin,
  CheckSquare,
  Square,
  Send,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import { GroupState, INDIAN_CITIES, Participant, ScreenId } from '../services/mockData';
import { MyAssignmentView } from '../services/mockBackend';
import GiftBox3D from '../components/three/GiftBox3D';
import FlyingSleigh3D from '../components/three/FlyingSleigh3D';
import CartoonAvatar from '../components/CartoonAvatar';
import IndiaSleighMap, { CityMarkerData } from '../components/IndiaSleighMap';

interface MysteryVaultScreenProps {
  group: GroupState;
  currentUser: Participant | null;
  myAssignment: MyAssignmentView | null;
  onRevealGift: () => void;
  onToggleWishlistPicked: (recipientId: string, itemId: string) => void;
  onMarkDispatched: () => Promise<void>;
  onPlayBells: () => void;
  onNavigate: (screen: ScreenId) => void;
}

export default function MysteryVaultScreen({
  group,
  currentUser,
  myAssignment,
  onRevealGift,
  onToggleWishlistPicked,
  onMarkDispatched,
  onPlayBells,
  onNavigate,
}: MysteryVaultScreenProps) {
  const [isOpening, setIsOpening] = useState(false);

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-2xl py-8 pb-16">
        <div className="wood-panel rounded-[28px] p-6 sm:p-8 text-center">
          <GiftBox3D isLocked heightClass="h-64" onClick={() => onNavigate('auth')} />
          <h1 className="mt-5 font-serif text-2xl sm:text-3xl font-extrabold text-[#FFD166]">
            The 3D Mystery Vault
          </h1>
          <p className="mt-2 text-sm font-medium text-[#F4E8D2]">
            Sign in inside the Cozy Cabin Portal to unlock and unwrap your private Secret Santa match!
          </p>
          <button
            type="button"
            onClick={() => onNavigate('auth')}
            className="btn-rpg btn-crimson mt-5 rounded-2xl px-7 py-3 font-pixel text-base font-bold"
          >
            Sign In to Enter Vault
          </button>
        </div>
      </div>
    );
  }

  if (group.status !== 'DRAW_COMPLETED' || !myAssignment) {
    return (
      <div className="mx-auto max-w-2xl py-6 pb-16">
        <div className="wood-panel rounded-[28px] p-6 sm:p-8 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-200 px-3.5 py-1 font-pixel text-xs font-bold text-[#2A160B] mb-4">
            <Lock className="h-3.5 w-3.5" />
            WAITING FOR ORGANISER TO START DRAW
          </span>
          <GiftBox3D isLocked heightClass="h-72" />
          <h1 className="mt-5 font-serif text-2xl sm:text-3xl font-extrabold text-[#FFD166]">
            Your 3D Mystery Box Is Sealed
          </h1>
          <p className="mt-2 text-sm font-medium text-[#F4E8D2]">
            Once {group.name}&apos;s organiser starts the Secret Santa draw in the Lobby, your golden lock will turn ready to unwrap!
          </p>
          <button
            type="button"
            onClick={() => onNavigate('lobby')}
            className="btn-rpg btn-gold mt-5 rounded-2xl px-6 py-3 font-pixel text-sm font-bold"
          >
            Return to Group Lobby
          </button>
        </div>
      </div>
    );
  }

  const handleUnwrap = () => {
    if (isOpening || myAssignment.revealed) return;
    setIsOpening(true);
    onPlayBells();
    confetti({
      particleCount: 110,
      spread: 85,
      origin: { y: 0.55 },
      colors: ['#FFD166', '#D62828', '#2D6A4F', '#F8F7F1'],
    });
    setTimeout(() => {
      onRevealGift();
      setIsOpening(false);
    }, 950);
  };

  // SCREEN 7: LOCKED GIFT BOX (READY TO UNLOCK)
  if (!myAssignment.revealed) {
    return (
      <div className="mx-auto max-w-2xl pb-16">
        <div className="wood-panel rounded-[28px] p-5 sm:p-8 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2D6A4F] border border-[#FFD166]/60 px-3.5 py-1 font-pixel text-xs font-bold text-[#FFD166] mb-3">
            <Sparkles className="h-3.5 w-3.5" />
            DRAW COMPLETE — READY TO UNLOCK!
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-extrabold text-[#FFD166]">
            The Mystery Vault
          </h1>
          <p className="mt-1 mb-5 text-xs sm:text-sm font-medium text-[#F4E8D2]">
            Hey {currentUser.name.split(' ')[0]}, your 3D gift box is glowing! Click Unwrap to reveal your secret match.
          </p>

          <GiftBox3D
            isLocked
            isOpening={isOpening}
            heightClass="h-72 sm:h-80"
            onClick={handleUnwrap}
          />

          <button
            type="button"
            onClick={handleUnwrap}
            disabled={isOpening}
            className="btn-rpg btn-crimson mt-6 inline-flex items-center gap-2.5 rounded-2xl px-8 py-4 font-pixel text-base sm:text-lg font-bold"
          >
            <Sparkles className="h-5 w-5" />
            <span>{isOpening ? 'Unwrapping 3D Box...' : 'Reveal My Secret Santa ✨'}</span>
          </button>
        </div>
      </div>
    );
  }

  // SCREEN 8: MAGICAL RECIPIENT REVEAL
  const { recipient, shipped, deliveryStage } = myAssignment;
  const fromCityMeta = INDIAN_CITIES[currentUser.city];
  const toCityMeta = INDIAN_CITIES[recipient.city];

  const highlightRoute =
    fromCityMeta && toCityMeta
      ? {
          fromCity: currentUser.city,
          toCity: recipient.city,
          fromCoords: fromCityMeta.coords,
          toCoords: toCityMeta.coords,
        }
      : null;

  const revealCityMarkers: CityMarkerData[] = [];
  if (fromCityMeta) {
    revealCityMarkers.push({
      cityName: currentUser.city,
      coords: fromCityMeta.coords,
      participants: [
        { id: currentUser.id, name: `${currentUser.name} (You)`, shipped, deliveryStage },
      ],
    });
  }
  if (toCityMeta && recipient.city !== currentUser.city) {
    revealCityMarkers.push({
      cityName: recipient.city,
      coords: toCityMeta.coords,
      participants: [
        { id: recipient.id, name: `${recipient.name} (Match)`, shipped, deliveryStage },
      ],
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.45 }}
      className="space-y-6 pb-16"
    >
      {/* Hero Reveal Banner + 3D Flying Sleigh */}
      <div className="wood-panel relative overflow-hidden rounded-[28px] p-5 sm:p-7">
        <div className="pointer-events-none absolute inset-x-0 -top-2 opacity-80">
          <FlyingSleigh3D className="h-24 w-full" />
        </div>
        <div className="relative z-10 flex flex-col gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <CartoonAvatar avatarId={recipient.avatar} size={76} />
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD166] px-3 py-0.5 font-pixel text-xs font-bold text-[#2A160B]">
                <Sparkles className="h-3.5 w-3.5" />
                YOUR SECRET SANTA MATCH
              </span>
              <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-extrabold text-[#F8F7F1]">
                {recipient.name}
              </h1>
              <p className="mt-0.5 inline-flex items-center gap-1.5 font-pixel text-sm font-bold text-[#FFD166]">
                <MapPin className="h-4 w-4" />
                <span>
                  Sleigh Route: {currentUser.city} ➔ {recipient.city}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {shipped ? (
              <div className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#FFD166] bg-[#2D6A4F] px-5 py-3 font-pixel text-sm font-bold text-white shadow-rpg-sm">
                <CheckCircle2 className="h-5 w-5 text-[#FFD166]" />
                <span>Sleigh Dispatched!</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={async () => {
                  onPlayBells();
                  await onMarkDispatched();
                }}
                className="btn-rpg btn-gold inline-flex items-center gap-2 rounded-2xl px-5 py-3 font-pixel text-sm font-bold"
              >
                <Send className="h-4 w-4" />
                <span>Mark My Gift as Dispatched 🛷</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 3-Part Reveal Grid: Unwrapped 3D Box + Wishlist Checkboxes + Curved India Sleigh Map */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-4">
          <div className="parchment-card rounded-[24px] p-4">
            <p className="font-pixel text-xs font-bold text-[#2D6A4F] mb-2">
              UNWRAPPED 3D GIFT BOX
            </p>
            <GiftBox3D isLocked={false} isRevealed heightClass="h-60" />
          </div>
        </div>

        <div className="lg:col-span-4 parchment-card rounded-[24px] p-5">
          <div className="border-b-2 border-[#987054]/25 pb-3 mb-3">
            <h2 className="font-serif text-xl font-extrabold text-[#2A160B]">
              {recipient.name.split(' ')[0]}&apos;s Wishlist
            </h2>
            <p className="text-xs font-semibold text-[#4A2C2A]">
              Budget: ₹{group.budget.toLocaleString('en-IN')} • Click to mark selected gift
            </p>
          </div>

          <div className="space-y-2.5">
            {recipient.wishlist.map((item) => (
              <div
                key={item.id}
                onClick={() => onToggleWishlistPicked(recipient.id, item.id)}
                className={`cursor-pointer rounded-2xl border-2 p-3 transition-all ${
                  item.picked
                    ? 'border-[#2D6A4F] bg-emerald-50 shadow-sm'
                    : 'border-[#987054]/25 bg-white/85 hover:border-[#2A160B]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2">
                    {item.picked ? (
                      <CheckSquare className="mt-0.5 h-5 w-5 shrink-0 text-[#2D6A4F]" />
                    ) : (
                      <Square className="mt-0.5 h-5 w-5 shrink-0 text-[#987054]" />
                    )}
                    <div>
                      <p
                        className={`font-serif text-sm font-extrabold ${
                          item.picked ? 'line-through text-emerald-900' : 'text-[#2A160B]'
                        }`}
                      >
                        {item.title}
                      </p>
                      {item.picked && (
                        <span className="inline-block mt-0.5 rounded-full bg-[#2D6A4F] px-2 py-0.5 font-pixel text-[10px] font-bold text-white">
                          Gift Selected ✓
                        </span>
                      )}
                      {item.note && (
                        <p className="mt-0.5 text-[11px] text-[#4A2C2A]">Note: {item.note}</p>
                      )}
                      {item.url && (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-sky-700 hover:underline"
                        >
                          <span>View Idea</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#FFD166]/45 px-2 py-0.5 font-pixel text-xs font-bold text-[#2A160B]">
                    ₹{item.price}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 parchment-card rounded-[24px] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-serif text-xl font-extrabold text-[#2A160B]">
                Sleigh Route Map
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('map')}
                className="btn-rpg btn-cream rounded-xl px-3 py-1 font-pixel text-xs font-bold"
              >
                Full Map
              </button>
            </div>
            <IndiaSleighMap
              variant="reveal"
              cityMarkers={revealCityMarkers}
              highlightRoute={highlightRoute}
              heightClass="h-64"
            />
          </div>
          <p className="mt-3 text-xs font-semibold text-[#4A2C2A]">
            Strictly Private: Only you can view {recipient.name.split(' ')[0]}&apos;s match &amp; wishlist.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
