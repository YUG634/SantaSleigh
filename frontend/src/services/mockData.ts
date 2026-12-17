export type AvatarId =
  | 'reindeer'
  | 'elf'
  | 'owl'
  | 'fox'
  | 'bear'
  | 'bunny'
  | 'cat'
  | 'gingerbread';

export type DeliveryStage = 'PREPARING' | 'DISPATCHED' | 'DELIVERED';

export type ScreenId =
  | 'landing'
  | 'auth'
  | 'create'
  | 'join'
  | 'lobby'
  | 'wishlist'
  | 'locked'
  | 'reveal'
  | 'map';

export type DemoPresetId =
  | 'visitor'
  | 'organizer_pre'
  | 'participant_locked'
  | 'participant_revealed'
  | 'dropout_sim';

export interface CityMeta {
  name: string;
  state: string;
  coords: [number, number];
  region: string;
}

export interface WishlistItem {
  id: string;
  title: string;
  price: number;
  note: string;
  url: string;
  picked: boolean;
}

export interface Participant {
  id: string;
  name: string;
  email: string;
  city: string;
  avatar: AvatarId;
  role: 'ORGANISER' | 'PARTICIPANT';
  status: 'ACTIVE' | 'DROPPED';
  online: boolean;
  wishlist: WishlistItem[];
}

export interface RestrictedPair {
  id: string;
  userA: string;
  userB: string;
  label?: string;
}

export interface AssignmentRecord {
  receiverId: string;
  revealed: boolean;
  shipped: boolean;
  deliveryStage: DeliveryStage;
  updatedAt: string;
}

export interface GroupState {
  id: string;
  name: string;
  budget: number;
  deadline: string;
  inviteCode: string;
  organizerId: string;
  status: 'PRE_DRAW' | 'DRAW_COMPLETED';
  drawVersion: number;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  type: 'DRAW' | 'SLEIGH' | 'REASSIGN';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export const INDIAN_CITIES: Record<string, CityMeta> = {
  Vadodara: { name: 'Vadodara', state: 'Gujarat', coords: [22.3072, 73.1812], region: 'West' },
  Mumbai: { name: 'Mumbai', state: 'Maharashtra', coords: [19.076, 72.8777], region: 'West' },
  Delhi: { name: 'Delhi', state: 'NCR', coords: [28.6139, 77.209], region: 'North' },
  Bengaluru: { name: 'Bengaluru', state: 'Karnataka', coords: [12.9716, 77.5946], region: 'South' },
  Kolkata: { name: 'Kolkata', state: 'West Bengal', coords: [22.5726, 88.3639], region: 'East' },
  Chennai: { name: 'Chennai', state: 'Tamil Nadu', coords: [13.0827, 80.2707], region: 'South' },
  Hyderabad: { name: 'Hyderabad', state: 'Telangana', coords: [17.385, 78.4867], region: 'South' },
  Pune: { name: 'Pune', state: 'Maharashtra', coords: [18.5204, 73.8567], region: 'West' },
  Jaipur: { name: 'Jaipur', state: 'Rajasthan', coords: [26.9124, 75.7873], region: 'North' },
  Bhubaneswar: { name: 'Bhubaneswar', state: 'Odisha', coords: [20.2961, 85.8245], region: 'East' },
  Ahmedabad: { name: 'Ahmedabad', state: 'Gujarat', coords: [23.0225, 72.5714], region: 'West' },
  Goa: { name: 'Goa', state: 'Goa', coords: [15.2993, 74.124], region: 'West' },
};

export const CITY_LIST: CityMeta[] = Object.values(INDIAN_CITIES);

export const AVATAR_OPTIONS: Array<{
  id: AvatarId;
  label: string;
  bg: string;
  ring: string;
}> = [
  { id: 'reindeer', label: 'Pip Reindeer', bg: '#FDE4CF', ring: '#FB8500' },
  { id: 'elf', label: 'Milo Cozy Elf', bg: '#D8F3DC', ring: '#2D6A4F' },
  { id: 'owl', label: 'Lumi Snow Owl', bg: '#E0F2FE', ring: '#0284C7' },
  { id: 'fox', label: 'Rusty Pine Fox', bg: '#FFE5D9', ring: '#D62828' },
  { id: 'bear', label: 'Bramble Bear', bg: '#F3E5D8', ring: '#987054' },
  { id: 'bunny', label: 'Clover Bunny', bg: '#FCE7F3', ring: '#DB2777' },
  { id: 'cat', label: 'Mittens Cat', bg: '#FEF3C7', ring: '#D97706' },
  { id: 'gingerbread', label: 'Crumb Cookie', bg: '#FDE68A', ring: '#92400E' },
];

export const INITIAL_PARTICIPANTS: Participant[] = [
  {
    id: 'u-ayush',
    name: 'Ayush Patel',
    email: 'ayush@winterhacks.in',
    city: 'Vadodara',
    avatar: 'reindeer',
    role: 'ORGANISER',
    status: 'ACTIVE',
    online: true,
    wishlist: [
      { id: 'w-a1', title: 'Artisanal South Indian Filter Coffee Kit', price: 650, note: 'Medium-dark roast preferred!', url: 'https://example.in/coffee', picked: false },
      { id: 'w-a2', title: 'Project Hail Mary (Hardcover Edition)', price: 549, note: 'Love sci-fi reads', url: '', picked: false },
      { id: 'w-a3', title: 'Warm Woollen Desk Mat (Charcoal)', price: 799, note: 'Cozy for late-night builds', url: '', picked: false },
    ],
  },
  {
    id: 'u-rohan',
    name: 'Rohan Verma',
    email: 'rohan@mumbai.in',
    city: 'Mumbai',
    avatar: 'elf',
    role: 'PARTICIPANT',
    status: 'ACTIVE',
    online: true,
    wishlist: [
      { id: 'w-r1', title: 'Brass & Ceramic Pour-Over Dripper', price: 780, note: 'Love cozy morning brews', url: '', picked: false },
      { id: 'w-r2', title: 'Cinnamon & Cedarwood Soy Candle', price: 490, note: 'Warm winter scents please', url: '', picked: false },
      { id: 'w-r3', title: 'Retro Pixel Artisan Keycap', price: 650, note: 'Festive or golden theme!', url: '', picked: false },
      { id: 'w-r4', title: 'Dark Chocolate Sea Salt Truffle Box', price: 420, note: 'Eggless if possible', url: '', picked: false },
    ],
  },
  {
    id: 'u-priya',
    name: 'Priya Nair',
    email: 'priya@delhi.in',
    city: 'Delhi',
    avatar: 'owl',
    role: 'PARTICIPANT',
    status: 'ACTIVE',
    online: true,
    wishlist: [
      { id: 'w-p1', title: 'Handpainted Terracotta Chai Kulhad Set', price: 580, note: 'Set of 2 or 4', url: '', picked: false },
      { id: 'w-p2', title: 'Dotted Leatherette Sketchbook (A5)', price: 450, note: '120gsm cream paper', url: '', picked: false },
      { id: 'w-p3', title: 'Fairy Lights + Wooden Photo Garland', price: 399, note: 'Warm white LEDs', url: '', picked: false },
    ],
  },
  {
    id: 'u-ananya',
    name: 'Ananya Sen',
    email: 'ananya@bengaluru.in',
    city: 'Bengaluru',
    avatar: 'fox',
    role: 'PARTICIPANT',
    status: 'ACTIVE',
    online: true,
    wishlist: [
      { id: 'w-an1', title: 'Darjeeling First Flush Loose Leaf Tin', price: 620, note: 'Love floral teas!', url: '', picked: false },
      { id: 'w-an2', title: 'Cozy Knit Fair-Isle Winter Socks', price: 450, note: 'Mustard or pine green', url: '', picked: false },
      { id: 'w-an3', title: 'Studio Ghibli Illustrated Postcard Book', price: 599, note: 'Huge fan of Spirited Away', url: '', picked: false },
    ],
  },
  {
    id: 'u-kabir',
    name: 'Kabir Sharma',
    email: 'kabir@kolkata.in',
    city: 'Kolkata',
    avatar: 'bear',
    role: 'PARTICIPANT',
    status: 'ACTIVE',
    online: false,
    wishlist: [
      { id: 'w-k1', title: 'Insulated Travel Tumbler (500ml)', price: 850, note: 'Matte navy or forest green', url: '', picked: false },
      { id: 'w-k2', title: 'Spice-Infused Hot Chocolate Mix Jar', price: 495, note: 'Hazelnut or dark cocoa', url: '', picked: false },
      { id: 'w-k3', title: 'Desktop Succulent in Ceramic Fox Pot', price: 540, note: 'Low-maintenance plant!', url: '', picked: false },
    ],
  },
  {
    id: 'u-diya',
    name: 'Diya Reddy',
    email: 'diya@hyderabad.in',
    city: 'Hyderabad',
    avatar: 'bunny',
    role: 'PARTICIPANT',
    status: 'ACTIVE',
    online: true,
    wishlist: [
      { id: 'w-d1', title: 'Pastel Brush Pen Calligraphy Set', price: 680, note: 'Tombow or Kokuyo', url: '', picked: false },
      { id: 'w-d2', title: 'Sandalwood & Vanilla Diffuser Oil', price: 520, note: 'For study desk', url: '', picked: false },
      { id: 'w-d3', title: 'Cozy Fleece Throw Blanket (Plaid)', price: 890, note: 'Red & cream plaid', url: '', picked: false },
    ],
  },
  {
    id: 'u-vikram',
    name: 'Vikram Iyer',
    email: 'vikram@chennai.in',
    city: 'Chennai',
    avatar: 'cat',
    role: 'PARTICIPANT',
    status: 'ACTIVE',
    online: true,
    wishlist: [
      { id: 'w-v1', title: 'Retro Arcade Mini Desk Lamp', price: 799, note: 'Warm yellow glow', url: '', picked: false },
      { id: 'w-v2', title: 'Madras Filter Kaapi & Snacks Hamper', price: 560, note: 'Classic comfort box', url: '', picked: false },
      { id: 'w-v3', title: 'Magnetic Brass Bookmark Trio', price: 320, note: 'Celestial or pine motif', url: '', picked: false },
    ],
  },
];

export const INITIAL_RESTRICTIONS: RestrictedPair[] = [
  { id: 'res-1', userA: 'u-rohan', userB: 'u-priya', label: 'Siblings / Housemates' },
  { id: 'res-2', userA: 'u-kabir', userB: 'u-ananya', label: 'Paired Last Year' },
];

// Valid initial cycle respecting restrictions:
// Ayush -> Diya -> Kabir -> Priya -> Ananya -> Vikram -> Rohan -> Ayush
export const INITIAL_ASSIGNMENTS: Record<string, AssignmentRecord> = {
  'u-ayush': { receiverId: 'u-diya', revealed: true, shipped: true, deliveryStage: 'DELIVERED', updatedAt: '2026-12-16T18:10:00Z' },
  'u-diya': { receiverId: 'u-kabir', revealed: true, shipped: true, deliveryStage: 'DISPATCHED', updatedAt: '2026-12-16T17:45:00Z' },
  'u-kabir': { receiverId: 'u-priya', revealed: true, shipped: true, deliveryStage: 'DISPATCHED', updatedAt: '2026-12-16T19:02:00Z' },
  'u-priya': { receiverId: 'u-ananya', revealed: true, shipped: true, deliveryStage: 'DELIVERED', updatedAt: '2026-12-16T16:30:00Z' },
  'u-ananya': { receiverId: 'u-vikram', revealed: true, shipped: true, deliveryStage: 'DISPATCHED', updatedAt: '2026-12-16T19:20:00Z' },
  'u-vikram': { receiverId: 'u-rohan', revealed: false, shipped: false, deliveryStage: 'PREPARING', updatedAt: '2026-12-16T15:10:00Z' },
  'u-rohan': { receiverId: 'u-ayush', revealed: false, shipped: false, deliveryStage: 'PREPARING', updatedAt: '2026-12-16T15:10:00Z' },
};

export const INITIAL_GROUP: GroupState = {
  id: 'grp-nuv-2026',
  name: 'NUV & Friends Winter Exchange',
  budget: 1000,
  deadline: '2026-12-24',
  inviteCode: 'SANTA-2026-XMAS',
  organizerId: 'u-ayush',
  status: 'DRAW_COMPLETED',
  drawVersion: 1,
  createdAt: '2026-12-10T10:00:00Z',
};

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    type: 'DRAW',
    title: 'Mystery Vault Draw is Live!',
    message: 'Your 3D gift box is sealed and waiting. Head to the Mystery Vault to unwrap your match!',
    timestamp: '2 hours ago',
    read: false,
  },
  {
    id: 'notif-2',
    type: 'SLEIGH',
    title: '5 Sleighs Airborne Across India',
    message: 'Gifts from Vadodara, Hyderabad, Kolkata, Delhi & Bengaluru are already en route!',
    timestamp: '25 mins ago',
    read: true,
  },
];

export const DEMO_PRESETS: Array<{
  id: DemoPresetId;
  label: string;
  shortLabel: string;
  description: string;
}> = [
  {
    id: 'visitor',
    label: 'Unauthenticated Visitor',
    shortLabel: 'Visitor',
    description: 'Explore the Snowy Village Landing Page before signing in',
  },
  {
    id: 'organizer_pre',
    label: 'Organiser (Pre-Draw)',
    shortLabel: 'Organiser Pre-Draw',
    description: 'Signed in as Ayush Patel ready to run the Secret Santa draw',
  },
  {
    id: 'participant_locked',
    label: 'Participant (Locked Box)',
    shortLabel: 'Locked Box',
    description: 'Signed in as Rohan Verma with 3D Gift Box ready to unwrap',
  },
  {
    id: 'participant_revealed',
    label: 'Participant (Revealed)',
    shortLabel: 'Revealed',
    description: 'Signed in as Diya Reddy with recipient & 3D sleigh journey',
  },
  {
    id: 'dropout_sim',
    label: 'Simulate Dropout',
    shortLabel: 'Dropout Sim',
    description: 'Open Reindeer Control Centre to test minimum-change reassignment',
  },
];
