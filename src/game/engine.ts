import {
  BOSS_LOSS_DAMAGE, FATIGUE_QUESTS, FATIGUE_XP_MULT, HEAL_PER_QUEST, ITEMS, MAX_HP, MISSED_DAMAGE,
  PITY_LIMIT, RATES, SIZE_INFO, STATS, XP_PER_LEVEL, bossName, itemById,
} from './content';
import type { ItemDef } from './content';
import { addDays, daysBetween, weekStartOf } from './dates';
import type { CompanionId, Day, GameState, LastBattle, OwnedItem, Quest, Rarity, Rng, Size, Stat } from './types';

export const uid = (rng: Rng = Math.random) =>
  Date.now().toString(36) + Math.floor(rng() * 1e9).toString(36);

export function newGame(today: Day): GameState {
  return {
    version: 1,
    hero: { level: 1, xp: 0, hp: MAX_HP },
    stats: { INT: 1, VIT: 1, FOR: 1, ORD: 1, SPR: 1 },
    fatigue: 0,
    pity: 0,
    bag: [],
    quests: [],
    companion: 'rin',
    boss: { weekStart: weekStartOf(today), level: 1, damage: 0, claimed: false },
    lastBattle: null,
    streak: { count: 0, lastDay: null },
    lastProcessed: today,
  };
}

/* ---------- quests ---------- */

export interface QuestInput {
  title: string;
  stat: Stat;
  size: Size;
  due: Day | null;
  key: boolean;
}

export function addQuest(s: GameState, input: QuestInput, nowIso: string, rng: Rng = Math.random): GameState {
  const q: Quest = { id: uid(rng), ...clean(input), createdAt: nowIso };
  return { ...s, quests: [...s.quests, q] };
}

export function updateQuest(s: GameState, id: string, input: QuestInput, today: Day): GameState {
  return {
    ...s,
    quests: s.quests.map((q) => {
      if (q.id !== id) return q;
      const next: Quest = { ...q, ...clean(input) };
      // Moving a missed quest to today or later reschedules it. The HP already lost stays lost.
      if (next.missedOn && next.due && next.due >= today) delete next.missedOn;
      return next;
    }),
  };
}

export function deleteQuest(s: GameState, id: string): GameState {
  return { ...s, quests: s.quests.filter((q) => q.id !== id) };
}

function clean(input: QuestInput): QuestInput {
  const title = input.title.trim().slice(0, 120);
  // A key quest needs a due date so it can belong to a boss week.
  return { ...input, title, key: input.key && input.due !== null };
}

export const isOpen = (q: Quest) => !q.doneAt;
export const isMissed = (q: Quest) => !q.doneAt && !!q.missedOn;
export const baseXp = (q: Quest) => SIZE_INFO[q.size].xp;

export function damageFor(q: Quest, stats: Record<Stat, number>): number {
  return Math.round(baseXp(q) * (1 + stats.INT / 100));
}

/** Open quests first (missed, then by due date, key quests, bigger first), then today's finished ones. */
export function sortQuests(quests: Quest[], today: Day): Quest[] {
  const open = quests.filter(isOpen).sort((a, b) => {
    if (isMissed(a) !== isMissed(b)) return isMissed(a) ? -1 : 1;
    const ad = a.due ?? '9999-12-31';
    const bd = b.due ?? '9999-12-31';
    if (ad !== bd) return ad < bd ? -1 : 1;
    if (a.key !== b.key) return a.key ? -1 : 1;
    return SIZE_INFO[b.size].xp - SIZE_INFO[a.size].xp;
  });
  const doneToday = quests
    .filter((q) => q.doneAt && q.doneAt.slice(0, 10) === today)
    .sort((a, b) => (a.doneAt! < b.doneAt! ? 1 : -1));
  return [...open, ...doneToday];
}

/* ---------- boss ---------- */

const inWeek = (day: Day | null, weekStart: Day) =>
  !!day && day >= weekStart && day <= addDays(weekStart, 6);

export function bossQuests(s: GameState, weekStart: Day = s.boss.weekStart): Quest[] {
  return s.quests.filter((q) => q.key && inWeek(q.due, weekStart));
}

export function bossLevelMult(level: number): number {
  return Math.min(1.5, 1 + 0.05 * (level - 1));
}

export function bossMaxHp(s: GameState, weekStart: Day = s.boss.weekStart, level: number = s.boss.level): number {
  const total = bossQuests(s, weekStart).reduce((sum, q) => sum + baseXp(q), 0);
  return Math.round(total * bossLevelMult(level));
}

/** Finishing every key quest of the week always wins, whatever the damage numbers say. */
export function bossDefeated(s: GameState, weekStart: Day = s.boss.weekStart, damage = s.boss.damage, level = s.boss.level): boolean {
  const qs = bossQuests(s, weekStart);
  if (qs.length === 0) return false;
  return damage >= bossMaxHp(s, weekStart, level) || qs.every((q) => !!q.doneAt);
}

export function bossHpLeft(s: GameState): number {
  if (bossDefeated(s)) return 0;
  return Math.max(0, bossMaxHp(s) - s.boss.damage);
}

/* ---------- daily checks ---------- */

export interface DayReport {
  missed: Quest[];
  battle: LastBattle | null;
  hpLost: number;
}

export function processDay(s: GameState, today: Day): { state: GameState; report: DayReport } {
  const report: DayReport = { missed: [], battle: null, hpLost: 0 };
  if (today <= s.lastProcessed && weekStartOf(today) === s.boss.weekStart) {
    return { state: s, report };
  }
  let state = { ...s, hero: { ...s.hero } };

  // 1. Quests whose due day has passed become missed: HP damage and Fatigue.
  state.quests = state.quests.map((q) => {
    if (q.doneAt || q.missedOn || !q.due || q.due >= today) return q;
    report.missed.push(q);
    return { ...q, missedOn: q.due };
  });
  if (report.missed.length) {
    const dmg = MISSED_DAMAGE * report.missed.length;
    report.hpLost += dmg;
    state.hero.hp = Math.max(0, state.hero.hp - dmg);
    state.fatigue = FATIGUE_QUESTS;
  }

  // 2. A new week settles last week's boss.
  const ws = weekStartOf(today);
  if (ws !== state.boss.weekStart) {
    const old = state.boss;
    const had = bossQuests(state, old.weekStart).length > 0;
    const won = had && bossDefeated(state, old.weekStart, old.damage, old.level);
    const [name, title] = bossName(old.level);
    const battle: LastBattle = {
      weekStart: old.weekStart,
      name: `${name}, ${title}`,
      result: had ? (won ? 'won' : 'lost') : 'none',
      claimed: won ? old.claimed : true,
    };
    report.battle = battle;
    if (battle.result === 'lost') {
      report.hpLost += BOSS_LOSS_DAMAGE;
      state.hero.hp = Math.max(0, state.hero.hp - BOSS_LOSS_DAMAGE);
    }
    state.lastBattle = battle;
    state.boss = { weekStart: ws, level: had ? old.level + 1 : old.level, damage: 0, claimed: false };
  }

  state.lastProcessed = today;
  return { state, report };
}

/* ---------- chests ---------- */

export function pickRarity(pity: number, rng: Rng): { rarity: Rarity; pity: number } {
  const next = pity + 1;
  const r = rng();
  if (next >= PITY_LIMIT || r < RATES.SSR) return { rarity: 'SSR', pity: 0 };
  if (r < RATES.SSR + RATES.SR) return { rarity: 'SR', pity: next };
  return { rarity: 'R', pity: next };
}

function pickItem(rarity: Rarity, rng: Rng): ItemDef {
  const pool = ITEMS.filter((i) => i.rarity === rarity);
  return pool[Math.floor(rng() * pool.length) % pool.length];
}

export function applyItem(s: GameState, item: ItemDef): GameState {
  const e = item.effect;
  const hero = { ...s.hero };
  const stats = { ...s.stats };
  let fatigue = s.fatigue;
  if (e.kind === 'stat') stats[e.stat] += e.amount;
  if (e.kind === 'heal') hero.hp = Math.min(MAX_HP, hero.hp + e.amount);
  if (e.kind === 'phoenix') { hero.hp = MAX_HP; fatigue = 0; }
  return { ...s, hero, stats, fatigue };
}

function grant(s: GameState, item: ItemDef, nowIso: string, rng: Rng): { state: GameState; owned: OwnedItem } {
  const owned: OwnedItem = { uid: uid(rng), itemId: item.id, gotAt: nowIso };
  const state = applyItem({ ...s, bag: [owned, ...s.bag] }, item);
  return { state, owned };
}

export function openChest(s: GameState, nowIso: string, rng: Rng): { state: GameState; owned: OwnedItem } {
  const { rarity, pity } = pickRarity(s.pity, rng);
  return grant({ ...s, pity }, pickItem(rarity, rng), nowIso, rng);
}

/** Victory chest: SR guaranteed, 25% SSR. */
export function claimVictory(s: GameState, which: 'current' | 'last', nowIso: string, rng: Rng) {
  const ssr = rng() < 0.25;
  const base: GameState = which === 'current'
    ? { ...s, boss: { ...s.boss, claimed: true } }
    : { ...s, lastBattle: s.lastBattle ? { ...s.lastBattle, claimed: true } : null };
  const withPity = ssr ? { ...base, pity: 0 } : base;
  return grant(withPity, pickItem(ssr ? 'SSR' : 'SR', rng), nowIso, rng);
}

export const hasUnclaimedVictory = (s: GameState) =>
  s.lastBattle?.result === 'won' && !s.lastBattle.claimed;

/* ---------- finishing a quest ---------- */

export interface CompleteResult {
  xp: number;
  stat: Stat;
  statGain: number;
  bossDamage: number;
  levelUp: boolean;
  fatigueCleared: boolean;
  bossDefeatedNow: boolean;
  chest: OwnedItem | null;
}

export function completeQuest(
  s: GameState, id: string, today: Day, nowIso: string, rng: Rng,
): { state: GameState; result: CompleteResult } | null {
  const q = s.quests.find((x) => x.id === id);
  if (!q || q.doneAt) return null;
  const size = SIZE_INFO[q.size];

  let xp = size.xp;
  if (q.missedOn) xp *= 0.5;
  if (s.fatigue > 0) xp *= FATIGUE_XP_MULT;
  if (s.hero.hp === 0) xp *= 0.5;
  xp = Math.round(xp);

  const wasDefeated = bossDefeated(s);
  const hero = { ...s.hero, hp: Math.min(MAX_HP, s.hero.hp + HEAL_PER_QUEST), xp: s.hero.xp + xp };
  let levelUp = false;
  while (hero.xp >= XP_PER_LEVEL) {
    hero.xp -= XP_PER_LEVEL;
    hero.level += 1;
    hero.hp = MAX_HP;
    levelUp = true;
  }
  const stats = { ...s.stats, [q.stat]: s.stats[q.stat] + size.statGain };
  const fatigue = Math.max(0, s.fatigue - 1);

  const hitsBoss = q.key && inWeek(q.due, s.boss.weekStart) && !wasDefeated;
  const bossDamage = hitsBoss ? damageFor(q, s.stats) : 0;

  const yesterday = addDays(today, -1);
  const streak = s.streak.lastDay === today
    ? s.streak
    : { count: s.streak.lastDay === yesterday ? s.streak.count + 1 : 1, lastDay: today };

  let state: GameState = {
    ...s,
    hero,
    stats,
    fatigue,
    streak,
    boss: { ...s.boss, damage: s.boss.damage + bossDamage },
    quests: s.quests.map((x) => (x.id === id ? { ...x, doneAt: nowIso, xpGained: xp } : x)),
  };

  let chest: OwnedItem | null = null;
  if (rng() < size.chestChance) {
    const opened = openChest(state, nowIso, rng);
    state = opened.state;
    chest = opened.owned;
  }

  return {
    state,
    result: {
      xp,
      stat: q.stat,
      statGain: size.statGain,
      bossDamage,
      levelUp,
      fatigueCleared: s.fatigue > 0 && fatigue === 0,
      bossDefeatedNow: !wasDefeated && bossDefeated(state),
      chest,
    },
  };
}

/* ---------- misc ---------- */

export const setCompanion = (s: GameState, id: CompanionId): GameState => ({ ...s, companion: id });

export function currentStreak(s: GameState, today: Day): number {
  if (!s.streak.lastDay) return 0;
  return daysBetween(s.streak.lastDay, today) <= 1 ? s.streak.count : 0;
}

export function doneThisWeek(s: GameState, today: Day): number {
  const ws = weekStartOf(today);
  return s.quests.filter((q) => q.doneAt && q.doneAt.slice(0, 10) >= ws).length;
}

export function itemDef(o: OwnedItem) {
  return itemById(o.itemId);
}

export { STATS };
