import { describe, expect, it } from 'vitest';
import {
  addQuest, bossDefeated, bossHpLeft, bossMaxHp, claimVictory, completeQuest, currentStreak,
  hasUnclaimedVictory, newGame, pickRarity, processDay, sortQuests, updateQuest,
} from './engine';
import type { QuestInput } from './engine';
import { addDays, dueLabel, weekStartOf } from './dates';
import type { GameState } from './types';

const WED = '2026-12-02'; // a Wednesday
const NOW = '2026-12-02T10:00:00.000Z';
const never = () => 0.99; // rng that never drops a chest and never rolls high rarity
const always = () => 0; // rng that always drops a chest and rolls SSR

const q = (over: Partial<QuestInput> = {}): QuestInput => ({
  title: 'Bio report', stat: 'INT', size: 'M', due: WED, key: false, ...over,
});

function withQuests(...inputs: QuestInput[]): GameState {
  let s = newGame(WED);
  let n = 0;
  for (const i of inputs) s = addQuest(s, i, NOW, () => (n++ + 1) / 1000);
  return s;
}

describe('dates', () => {
  it('finds Monday of the week', () => {
    expect(weekStartOf(WED)).toBe('2026-11-30');
    expect(weekStartOf('2026-12-06')).toBe('2026-11-30'); // Sunday
    expect(weekStartOf('2026-12-07')).toBe('2026-12-07'); // next Monday
  });
  it('labels due dates', () => {
    expect(dueLabel(WED, WED)).toBe('Today');
    expect(dueLabel('2026-12-03', WED)).toBe('Tomorrow');
    expect(dueLabel('2026-12-05', WED)).toBe('Sat');
    expect(dueLabel('2026-12-20', WED)).toBe('Dec 20');
  });
});

describe('completing quests', () => {
  it('gives XP, a stat point and a little HP', () => {
    let s = withQuests(q());
    s = { ...s, hero: { ...s.hero, hp: 90 } };
    const r = completeQuest(s, s.quests[0].id, WED, NOW, never)!;
    expect(r.result.xp).toBe(50);
    expect(r.state.hero.xp).toBe(50);
    expect(r.state.stats.INT).toBe(2);
    expect(r.state.hero.hp).toBe(92);
    expect(r.result.chest).toBeNull();
    expect(r.state.quests[0].doneAt).toBe(NOW);
  });

  it('cannot complete the same quest twice', () => {
    const s = withQuests(q());
    const once = completeQuest(s, s.quests[0].id, WED, NOW, never)!.state;
    expect(completeQuest(once, s.quests[0].id, WED, NOW, never)).toBeNull();
  });

  it('levels up at 500 XP and heals fully', () => {
    let s = withQuests(q({ size: 'L' }));
    s = { ...s, hero: { level: 1, xp: 450, hp: 40 } };
    const r = completeQuest(s, s.quests[0].id, WED, NOW, never)!;
    expect(r.result.levelUp).toBe(true);
    expect(r.state.hero).toEqual({ level: 2, xp: 70, hp: 100 });
  });

  it('big quests always drop a chest', () => {
    const s = withQuests(q({ size: 'L' }));
    const r = completeQuest(s, s.quests[0].id, WED, NOW, () => 0.5)!;
    expect(r.result.chest).not.toBeNull();
    expect(r.state.bag).toHaveLength(1);
  });

  it('applies Fatigue (-10%) and clears it after two quests', () => {
    let s = withQuests(q(), q({ title: 'Gym' }));
    s = { ...s, fatigue: 2 };
    const a = completeQuest(s, s.quests[0].id, WED, NOW, never)!;
    expect(a.result.xp).toBe(45);
    const b = completeQuest(a.state, s.quests[1].id, WED, NOW, never)!;
    expect(b.result.fatigueCleared).toBe(true);
    expect(b.state.fatigue).toBe(0);
  });
});

describe('missed quests', () => {
  it('cost 8 HP each and add Fatigue when the day passes', () => {
    const s = withQuests(q({ due: WED }), q({ title: 'Laundry', due: WED }), q({ title: 'Later', due: '2026-12-10' }));
    const { state, report } = processDay(s, '2026-12-03');
    expect(report.missed).toHaveLength(2);
    expect(state.hero.hp).toBe(84);
    expect(state.fatigue).toBe(2);
    expect(state.quests.filter((x) => x.missedOn)).toHaveLength(2);
  });

  it('are only punished once', () => {
    const s = withQuests(q());
    const once = processDay(s, '2026-12-03').state;
    const twice = processDay(once, '2026-12-04').state;
    expect(twice.hero.hp).toBe(once.hero.hp);
  });

  it('give half XP when redone', () => {
    const s = processDay(withQuests(q({ size: 'M' })), '2026-12-03').state;
    const r = completeQuest({ ...s, fatigue: 0 }, s.quests[0].id, '2026-12-03', NOW, never)!;
    expect(r.result.xp).toBe(25);
  });

  it('stop counting as missed when rescheduled', () => {
    const s = processDay(withQuests(q()), '2026-12-03').state;
    const moved = updateQuest(s, s.quests[0].id, q({ due: '2026-12-04' }), '2026-12-03');
    expect(moved.quests[0].missedOn).toBeUndefined();
    expect(moved.hero.hp).toBe(s.hero.hp);
  });

  it('come first in the list', () => {
    const s = processDay(withQuests(q({ title: 'Soon', due: '2026-12-04' }), q({ title: 'Old', due: WED })), '2026-12-03').state;
    expect(sortQuests(s.quests, '2026-12-03')[0].title).toBe('Old');
  });
});

describe('weekly boss', () => {
  it('has HP from this week\'s key quests only', () => {
    const s = withQuests(
      q({ key: true, size: 'L', due: '2026-12-04' }),
      q({ key: true, size: 'M', due: '2026-12-06' }),
      q({ key: true, size: 'M', due: '2026-12-08' }), // next week
      q({ key: false, size: 'L' }),
    );
    expect(bossMaxHp(s)).toBe(170);
  });

  it('a key quest needs a due date', () => {
    const s = withQuests(q({ key: true, due: null }));
    expect(s.quests[0].key).toBe(false);
  });

  it('is always beaten when every key quest is done', () => {
    let s = withQuests(q({ key: true, size: 'L' }), q({ key: true, size: 'S' }));
    s = { ...s, stats: { ...s.stats, INT: 0 }, boss: { ...s.boss, level: 9 } };
    for (const x of s.quests) s = completeQuest(s, x.id, WED, NOW, never)!.state;
    expect(bossDefeated(s)).toBe(true);
    expect(bossHpLeft(s)).toBe(0);
  });

  it('a loss costs 15 HP and the next boss is stronger', () => {
    const s = withQuests(q({ key: true, due: '2026-12-05' }));
    const { state, report } = processDay({ ...s, lastProcessed: '2026-12-06' }, '2026-12-07');
    expect(report.battle?.result).toBe('lost');
    // 15 for the loss + 8 for the missed quest itself
    expect(state.hero.hp).toBe(100 - 15 - 8);
    expect(state.boss.level).toBe(2);
    expect(state.boss.weekStart).toBe('2026-12-07');
  });

  it('a win carries an unopened chest into the next week', () => {
    let s = withQuests(q({ key: true, due: '2026-12-04' }));
    s = completeQuest(s, s.quests[0].id, WED, NOW, never)!.state;
    const next = processDay(s, addDays(WED, 5)).state;
    expect(next.lastBattle?.result).toBe('won');
    expect(hasUnclaimedVictory(next)).toBe(true);
    const claimed = claimVictory(next, 'last', NOW, () => 0.9).state;
    expect(hasUnclaimedVictory(claimed)).toBe(false);
    expect(claimed.bag).toHaveLength(1);
  });

  it('a week with no key quests has no battle and no level change', () => {
    const { state, report } = processDay(withQuests(q()), '2026-12-07');
    expect(report.battle?.result).toBe('none');
    expect(state.boss.level).toBe(1);
  });
});

describe('chests', () => {
  it('guarantee SSR on the 10th pull', () => {
    expect(pickRarity(9, never)).toEqual({ rarity: 'SSR', pity: 0 });
    expect(pickRarity(3, never)).toEqual({ rarity: 'R', pity: 4 });
    expect(pickRarity(3, always).rarity).toBe('SSR');
  });
});

describe('streaks', () => {
  it('count consecutive days and reset after a gap', () => {
    let s = withQuests(q(), q({ title: 'b' }), q({ title: 'c' }));
    s = completeQuest(s, s.quests[0].id, WED, NOW, never)!.state;
    s = completeQuest(s, s.quests[1].id, '2026-12-03', NOW, never)!.state;
    expect(currentStreak(s, '2026-12-03')).toBe(2);
    expect(currentStreak(s, '2026-12-05')).toBe(0);
  });
});
