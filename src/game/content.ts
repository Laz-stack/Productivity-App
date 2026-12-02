import type { CompanionId, Rarity, Size, Stat } from './types';

export const STATS: Stat[] = ['INT', 'VIT', 'FOR', 'ORD', 'SPR'];

export const STAT_INFO: Record<Stat, { name: string; area: string }> = {
  INT: { name: 'Intellect', area: 'School' },
  VIT: { name: 'Vitality', area: 'Health' },
  FOR: { name: 'Fortune', area: 'Money' },
  ORD: { name: 'Order', area: 'Home' },
  SPR: { name: 'Spirit', area: 'Self' },
};

export const SIZE_INFO: Record<Size, { label: string; hint: string; xp: number; statGain: number; chestChance: number }> = {
  S: { label: 'Small', hint: 'Under 30 min', xp: 20, statGain: 1, chestChance: 0.4 },
  M: { label: 'Medium', hint: 'An hour or two', xp: 50, statGain: 1, chestChance: 0.6 },
  L: { label: 'Big', hint: 'Half a day or more', xp: 120, statGain: 3, chestChance: 1 },
};

export const XP_PER_LEVEL = 500;
export const MAX_HP = 100;
export const MISSED_DAMAGE = 8;
export const FATIGUE_QUESTS = 2;
export const FATIGUE_XP_MULT = 0.9;
export const BOSS_LOSS_DAMAGE = 15;
export const HEAL_PER_QUEST = 2;
export const PITY_LIMIT = 10;
export const RATES = { SSR: 0.03, SR: 0.17 };

export type ItemEffect =
  | { kind: 'stat'; stat: Stat; amount: number }
  | { kind: 'heal'; amount: number }
  | { kind: 'phoenix' }
  | { kind: 'cosmetic' };

export interface ItemDef {
  id: string;
  name: string;
  rarity: Rarity;
  text: string;
  effect: ItemEffect;
}

export const ITEMS: ItemDef[] = [
  { id: 'quill', name: 'Ink-stained Quill', rarity: 'R', text: '+1 INT', effect: { kind: 'stat', stat: 'INT', amount: 1 } },
  { id: 'bread', name: "Traveler's Bread", rarity: 'R', text: 'Heals 10 HP', effect: { kind: 'heal', amount: 10 } },
  { id: 'charm', name: 'Copper Charm', rarity: 'R', text: '+1 FOR', effect: { kind: 'stat', stat: 'FOR', amount: 1 } },
  { id: 'herbs', name: 'Herb Pouch', rarity: 'R', text: '+1 VIT', effect: { kind: 'stat', stat: 'VIT', amount: 1 } },
  { id: 'broom', name: 'Hedge Broom', rarity: 'R', text: '+1 ORD', effect: { kind: 'stat', stat: 'ORD', amount: 1 } },
  { id: 'letter', name: 'Folded Letter', rarity: 'R', text: '+1 SPR', effect: { kind: 'stat', stat: 'SPR', amount: 1 } },
  { id: 'satchel', name: 'Moonlit Satchel', rarity: 'SR', text: '+3 ORD', effect: { kind: 'stat', stat: 'ORD', amount: 3 } },
  { id: 'crystal', name: 'Focus Crystal', rarity: 'SR', text: '+3 INT', effect: { kind: 'stat', stat: 'INT', amount: 3 } },
  { id: 'tonic', name: 'Starwell Tonic', rarity: 'SR', text: 'Heals 40 HP', effect: { kind: 'heal', amount: 40 } },
  { id: 'ribbon', name: "Rin's Star Ribbon", rarity: 'SR', text: 'A keepsake from Rin', effect: { kind: 'cosmetic' } },
  { id: 'grimoire', name: 'Astral Grimoire', rarity: 'SSR', text: '+8 INT', effect: { kind: 'stat', stat: 'INT', amount: 8 } },
  { id: 'phoenix', name: 'Phoenix Feather', rarity: 'SSR', text: 'Full heal, clears Fatigue', effect: { kind: 'phoenix' } },
];

export const itemById = (id: string) => ITEMS.find((i) => i.id === id);

export const BOSS_NAMES: [string, string][] = [
  ['Vorthrax', 'the Deadline Wyrm'],
  ['Morrowgast', 'the Procrastinant'],
  ['Skelda', 'Queen of Unread Mail'],
  ['Grimbleheap', 'the Laundry Golem'],
  ['Ashveil', 'the Exam Phantom'],
];

export function bossName(level: number): [string, string] {
  return BOSS_NAMES[(level - 1) % BOSS_NAMES.length];
}

export interface CompanionDef {
  id: CompanionId;
  name: string;
  role: string;
  desc: string;
}

export const COMPANIONS: CompanionDef[] = [
  { id: 'rin', name: 'Rin', role: 'Friend who pushes', desc: 'Loud, loyal, will not let you coast.' },
  { id: 'kael', name: 'Master Kael', role: 'Mentor, rough on you', desc: 'Old battlemage. Short on praise, never wrong.' },
  { id: 'mochi', name: 'Mochi', role: 'Pet who comforts', desc: 'A small cloud-fox. Believes in you completely.' },
];

export const companionById = (id: CompanionId) => COMPANIONS.find((c) => c.id === id)!;
