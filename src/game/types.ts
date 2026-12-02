export type Stat = 'INT' | 'VIT' | 'FOR' | 'ORD' | 'SPR';
export type Size = 'S' | 'M' | 'L';
export type Rarity = 'R' | 'SR' | 'SSR';
export type CompanionId = 'rin' | 'kael' | 'mochi';

/** A date in the owner's local calendar, written YYYY-MM-DD. */
export type Day = string;

export interface Quest {
  id: string;
  title: string;
  stat: Stat;
  size: Size;
  due: Day | null;
  /** Key quests count toward the weekly boss. */
  key: boolean;
  createdAt: string;
  doneAt?: string;
  /** Set when the due day passed without the quest being done. */
  missedOn?: Day;
  xpGained?: number;
}

export interface OwnedItem {
  uid: string;
  itemId: string;
  gotAt: string;
}

export interface BossState {
  /** Monday of the week this boss belongs to. */
  weekStart: Day;
  /** Grows by one each week, win or lose. */
  level: number;
  damage: number;
  /** Victory chest already opened for this week. */
  claimed: boolean;
}

export interface LastBattle {
  weekStart: Day;
  name: string;
  result: 'won' | 'lost' | 'none';
  /** Victory chest opened (only meaningful when result is 'won'). */
  claimed: boolean;
}

export interface GameState {
  version: 1;
  hero: { level: number; xp: number; hp: number };
  stats: Record<Stat, number>;
  /** Quests left to finish before Fatigue clears. 0 = no Fatigue. */
  fatigue: number;
  pity: number;
  bag: OwnedItem[];
  quests: Quest[];
  companion: CompanionId;
  boss: BossState;
  lastBattle: LastBattle | null;
  streak: { count: number; lastDay: Day | null };
  /** Last day the daily checks (missed quests, boss week) ran. */
  lastProcessed: Day;
}

export type Rng = () => number;
