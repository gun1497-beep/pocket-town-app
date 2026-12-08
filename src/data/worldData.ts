export type ZoneId = 'plaza' | 'beach' | 'forest' | 'home';

export interface FishItem {
  id: string;
  name: string;
  emoji: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legend';
  price: number;
  minRodLevel: number;
}

export interface BugItem {
  id: string;
  name: string;
  emoji: string;
  rarity: 'Common' | 'Rare' | 'Epic';
  price: number;
}

export interface FurnitureItem {
  id: string;
  name: string;
  emoji: string;
  price: number;
  desc: string;
}

export interface CostumeItem {
  id: string;
  name: string;
  hat: string;
  shirtColor: string;
  price: number;
}

export interface PetItem {
  id: string;
  name: string;
  emoji: string;
  price: number;
  bonusText: string;
}

export interface PlacedFurniture {
  uid: string;
  id: string;
  x: number;
  y: number;
}

export interface TownNPC {
  id: string;
  name: string;
  emoji: string;
  zone: ZoneId;
  x: number;
  y: number;
  line: string;
  action?: 'shop' | 'fish_tip' | 'quest';
}

export const WORLD_WIDTH = 1200;
export const WORLD_HEIGHT = 900;

export const FISH_LIST: FishItem[] = [
  { id: 'crucian', name: 'Crucian Carp', emoji: '🐟', rarity: 'Common', price: 18, minRodLevel: 1 },
  { id: 'clownfish', name: 'Clownfish', emoji: '🐠', rarity: 'Common', price: 25, minRodLevel: 1 },
  { id: 'puffer', name: 'Pufferfish', emoji: '🐡', rarity: 'Rare', price: 55, minRodLevel: 1 },
  { id: 'octopus', name: 'Baby Octopus', emoji: '🐙', rarity: 'Rare', price: 75, minRodLevel: 2 },
  { id: 'lobster', name: 'Red Lobster', emoji: '🦞', rarity: 'Epic', price: 140, minRodLevel: 2 },
  { id: 'shark', name: 'Mini Shark', emoji: '🦈', rarity: 'Legend', price: 320, minRodLevel: 3 },
  { id: 'whale', name: 'Starlight Whale', emoji: '🐋', rarity: 'Legend', price: 500, minRodLevel: 3 },
];

export const BUG_LIST: BugItem[] = [
  { id: 'butterfly', name: 'Sun Butterfly', emoji: '🦋', rarity: 'Common', price: 20 },
  { id: 'ladybug', name: 'Lucky Ladybug', emoji: '🐞', rarity: 'Common', price: 24 },
  { id: 'bee', name: 'Honey Bee', emoji: '🐝', rarity: 'Rare', price: 48 },
  { id: 'beetle', name: 'Stag Beetle', emoji: '🪲', rarity: 'Epic', price: 115 },
];

export const FURNITURE_SHOP: FurnitureItem[] = [
  { id: 'bed', name: 'Cozy Bed', emoji: '🛏️', price: 80, desc: 'Soft cloud bed for your home.' },
  { id: 'sofa', name: 'Mint Sofa', emoji: '🛋️', price: 95, desc: 'Comfy sofa for guests.' },
  { id: 'plant', name: 'Monstera Pot', emoji: '🪴', price: 45, desc: 'Fresh green vibe indoors.' },
  { id: 'tv', name: 'Retro TV', emoji: '📺', price: 130, desc: 'Watch Pocket Town cartoons.' },
  { id: 'arcade', name: 'Arcade Machine', emoji: '🕹️', price: 240, desc: 'Play classic mini games!' },
  { id: 'lamp', name: 'Star Lamp', emoji: '🏮', price: 65, desc: 'Warm evening glow.' },
];

export const COSTUME_SHOP: CostumeItem[] = [
  { id: 'default', name: 'Casual Tee', hat: '', shirtColor: '#3b82f6', price: 0 },
  { id: 'straw', name: 'Beach Straw Hat', hat: '👒', shirtColor: '#f59e0b', price: 70 },
  { id: 'cap', name: 'Street Cap', hat: '🧢', shirtColor: '#ef4444', price: 90 },
  { id: 'crown', name: 'Royal Crown', hat: '👑', shirtColor: '#8b5cf6', price: 300 },
  { id: 'wizard', name: 'Wizard Hat', hat: '🧙', shirtColor: '#10b981', price: 180 },
];

export const PET_SHOP: PetItem[] = [
  { id: 'dog', name: 'Sunny Puppy', emoji: '🐶', price: 120, bonusText: '+10% Sell Price' },
  { id: 'cat', name: 'Cream Kitty', emoji: '🐱', price: 150, bonusText: '+15% Rare Fish Chance' },
  { id: 'bunny', name: 'Clover Bunny', emoji: '🐰', price: 180, bonusText: '+20% Bug Speed' },
  { id: 'dragon', name: 'Pocket Dragon', emoji: '🐉', price: 450, bonusText: 'All-around Lucky Charm!' },
];

export const NPCS: TownNPC[] = [
  { id: 'mayor', name: 'Mayor Pip', emoji: '🦉', zone: 'plaza', x: 560, y: 360, line: 'Welcome to Pocket Town! Explore, fish, catch bugs, and build your dream home!', action: 'quest' },
  { id: 'shopkeeper', name: 'Mina Shop', emoji: '🦊', zone: 'plaza', x: 350, y: 460, line: 'Need furniture, outfits, or a cute pet? Tap Shop anytime!', action: 'shop' },
  { id: 'angler', name: 'Capt. Finn', emoji: '🦭', zone: 'beach', x: 600, y: 420, line: 'Walk down to the pier and cast your line! Better rods catch whales!', action: 'fish_tip' },
  { id: 'ranger', name: 'Ranger Leo', emoji: '🐻', zone: 'forest', x: 580, y: 450, line: 'Tap near glowing bugs in the forest to swing your net!', action: 'quest' },
];
