import React, { useEffect, useState } from 'react';
import {
  Lock,
  Plus,
  Trash2,
  Save,
  MapPin,
  IndianRupee,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
} from 'lucide-react';
import {
  AVATAR_OPTIONS,
  AvatarId,
  CITY_LIST,
  Participant,
  ScreenId,
  WishlistItem,
} from '../services/mockData';
import CartoonAvatar from '../components/CartoonAvatar';

interface WishlistScreenProps {
  currentUser: Participant | null;
  groupBudget: number;
  onSaveProfile: (updates: {
    name: string;
    city: string;
    avatar: AvatarId;
    wishlist: WishlistItem[];
  }) => Promise<void>;
  onNavigate: (screen: ScreenId) => void;
}

export default function WishlistScreen({
  currentUser,
  groupBudget,
  onSaveProfile,
  onNavigate,
}: WishlistScreenProps) {
  const [name, setName] = useState(currentUser?.name ?? '');
  const [city, setCity] = useState(currentUser?.city ?? 'Mumbai');
  const [avatar, setAvatar] = useState<AvatarId>(currentUser?.avatar ?? 'elf');
  const [wishlist, setWishlist] = useState<WishlistItem[]>(currentUser?.wishlist ?? []);
  const [newTitle, setNewTitle] = useState('');
  const [newPrice, setNewPrice] = useState('500');
  const [newNote, setNewNote] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name);
      setCity(currentUser.city);
      setAvatar(currentUser.avatar);
      setWishlist(currentUser.wishlist);
    }
  }, [currentUser]);

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-xl py-10 text-center">
        <div className="parchment-card rounded-[28px] p-8">
          <Lock className="mx-auto h-12 w-12 text-[#D62828] mb-3" />
          <h1 className="font-serif text-2xl font-extrabold text-[#2A160B]">
            Sign In to Open The Elf&apos;s Desk
          </h1>
          <p className="mt-2 text-sm font-medium text-[#4A2C2A]">
            Sign in (or use the Demo Control Bar) to choose your Indian city, pick an avatar, and pin 3–5 secret wishlist gift tags.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('auth')}
            className="btn-rpg btn-crimson mt-5 rounded-2xl px-6 py-3 font-pixel text-sm font-bold"
          >
            Enter Cozy Cabin Portal
          </button>
        </div>
      </div>
    );
  }

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || wishlist.length >= 5) return;
    const item: WishlistItem = {
      id: `w-${Date.now()}`,
      title: newTitle.trim(),
      price: Math.max(50, Number(newPrice) || 500),
      note: newNote.trim(),
      url: newUrl.trim(),
      picked: false,
    };
    const updated = [...wishlist, item];
    setWishlist(updated);
    await onSaveProfile({ name, city, avatar, wishlist: updated });
    setNewTitle('');
    setNewPrice('500');
    setNewNote('');
    setNewUrl('');
  };

  const handleRemoveItem = async (id: string) => {
    const updated = wishlist.filter((w) => w.id !== id);
    setWishlist(updated);
    await onSaveProfile({ name, city, avatar, wishlist: updated });
  };

  const handleSaveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveProfile({
      name: name.trim() || currentUser.name,
      city,
      avatar,
      wishlist,
    });
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2400);
  };

  const needsMore = wishlist.length < 3;

  return (
    <div className="mx-auto max-w-5xl pb-16 space-y-6">
      <div className="wood-panel relative overflow-hidden rounded-[26px] p-5 sm:p-6">
        <img
          src="/images/cabin-library.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center scale-[1.15] opacity-20"
        />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <CartoonAvatar avatarId={avatar} size={64} />
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2D6A4F] px-3 py-0.5 font-pixel text-xs font-bold text-white">
                <Lock className="h-3.5 w-3.5" />
                THE ELF&apos;S DESK • PROFILE &amp; WISHLIST
              </span>
              <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-extrabold text-[#FFD166]">
                {name || currentUser.name}&apos;s Secret Gift Tags
              </h1>
              <p className="mt-0.5 text-xs sm:text-sm font-semibold text-[#F4E8D2]">
                🔒 Your wishlist is hidden from everyone except your assigned Secret Santa.
              </p>
            </div>
          </div>

          <div className="parchment-card rounded-2xl px-4 py-2 text-center">
            <p className="text-[10px] font-extrabold uppercase text-[#987054]">Gift Tags</p>
            <p
              className={`font-pixel text-lg font-bold ${
                needsMore ? 'text-[#D62828]' : 'text-[#2D6A4F]'
              }`}
            >
              {wishlist.length} / 5 {needsMore ? '(Min 3)' : '✓ Ready'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <form
          onSubmit={handleSaveAll}
          className="parchment-card lg:col-span-2 rounded-[24px] p-5 space-y-5 h-fit"
        >
          <h2 className="font-serif text-xl font-extrabold text-[#2A160B]">
            1. Adventurer Profile &amp; City
          </h2>

          <div>
            <label className="block font-pixel text-xs font-bold uppercase text-[#987054] mb-1">
              Display Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="parchment-inset w-full rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#2A160B] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-pixel text-xs font-bold uppercase text-[#987054] mb-1">
              Indian City (12 Predefined Coordinates)
            </label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#D62828]" />
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="parchment-inset w-full rounded-xl py-2.5 pl-9 pr-3 text-sm font-bold text-[#2A160B] focus:outline-none"
              >
                {CITY_LIST.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}, {c.state}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block font-pixel text-xs font-bold uppercase text-[#987054] mb-2">
              Holiday Character Avatar
            </label>
            <div className="grid grid-cols-4 gap-2">
              {AVATAR_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAvatar(opt.id)}
                  className={`flex flex-col items-center rounded-2xl border-2 p-1.5 transition-all ${
                    avatar === opt.id
                      ? 'border-[#2A160B] bg-[#FFD166]/45 scale-105'
                      : 'border-transparent bg-white/75 hover:bg-amber-50'
                  }`}
                >
                  <CartoonAvatar avatarId={opt.id} size={40} />
                  <span className="mt-1 truncate w-full text-center font-pixel text-[10px] font-bold text-[#2A160B]">
                    {opt.label.split(' ')[0]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="btn-rpg btn-pine flex w-full items-center justify-center gap-2 rounded-xl py-2.5 font-pixel text-sm font-bold"
          >
            <Save className="h-4 w-4" />
            <span>Save Profile &amp; City</span>
          </button>

          {savedBanner && (
            <p className="flex items-center justify-center gap-1 text-xs font-extrabold text-[#2D6A4F]">
              <CheckCircle2 className="h-4 w-4" /> Saved to your Elf&apos;s Desk!
            </p>
          )}
        </form>

        <div className="parchment-card lg:col-span-3 rounded-[24px] p-5 space-y-4">
          <div>
            <h2 className="font-serif text-xl font-extrabold text-[#2A160B]">
              2. Pinned Wishlist Tags (3–5 Items)
            </h2>
            <p className="text-xs font-semibold text-[#4A2C2A]">
              Keep gift prices around ₹{groupBudget.toLocaleString('en-IN')}.
            </p>
          </div>

          {needsMore && (
            <div className="flex items-center gap-2 rounded-xl border-2 border-amber-500 bg-amber-100 px-3.5 py-2 text-xs font-bold text-amber-950">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" />
              <span>Add {3 - wishlist.length} more gift tag(s) to mark your wishlist ready.</span>
            </div>
          )}

          <div className="space-y-2.5">
            {wishlist.map((item, idx) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-3 rounded-2xl border-2 border-[#987054]/30 bg-white/85 p-3.5"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#2A160B] font-pixel text-[11px] font-bold text-[#FFD166]">
                      {idx + 1}
                    </span>
                    <p className="font-serif text-sm sm:text-base font-extrabold text-[#2A160B]">
                      {item.title}
                    </p>
                    <span
                      className={`rounded-full px-2 py-0.5 font-pixel text-[11px] font-bold ${
                        item.price > groupBudget
                          ? 'bg-rose-100 text-[#D62828]'
                          : 'bg-emerald-100 text-[#2D6A4F]'
                      }`}
                    >
                      ₹{item.price}
                    </span>
                  </div>
                  {item.note && (
                    <p className="mt-1 text-xs font-medium text-[#4A2C2A]">Note: {item.note}</p>
                  )}
                  {item.url && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-sky-700 hover:underline"
                    >
                      <span>Gift Link</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleRemoveItem(item.id)}
                  className="rounded-xl p-1.5 text-[#D62828] hover:bg-rose-100"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          {wishlist.length < 5 ? (
            <form
              onSubmit={handleAddItem}
              className="rounded-2xl border-2 border-dashed border-[#987054] bg-white/60 p-4 space-y-3"
            >
              <p className="font-pixel text-xs font-bold text-[#2A160B]">
                Pin New Gift Tag ({wishlist.length}/5)
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Gift idea (e.g. Ceramic Mug)"
                  className="parchment-inset sm:col-span-2 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold text-[#2A160B] focus:outline-none"
                />
                <div className="relative">
                  <IndianRupee className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#987054]" />
                  <input
                    type="number"
                    min={50}
                    max={25000}
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="parchment-inset w-full rounded-xl py-2 pl-7 pr-2 text-xs sm:text-sm font-bold text-[#2A160B] focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <input
                  type="text"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Optional note (color, roast, size...)"
                  className="parchment-inset rounded-xl px-3 py-2 text-xs font-semibold text-[#2A160B] focus:outline-none"
                />
                <input
                  type="url"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="Optional link (https://...)"
                  className="parchment-inset rounded-xl px-3 py-2 text-xs font-semibold text-[#2A160B] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="btn-rpg btn-gold inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-pixel text-xs sm:text-sm font-bold"
              >
                <Plus className="h-4 w-4" />
                <span>Pin Gift Tag</span>
              </button>
            </form>
          ) : (
            <p className="rounded-xl bg-emerald-50 border border-emerald-300 px-3.5 py-2.5 text-center text-xs font-bold text-emerald-900">
              All 5 gift tag slots are filled!
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
