import { bossHpLeft, bossQuests, isMissed, sortQuests } from './engine';
import type { CompanionId, Day, GameState } from './types';

type Ctx = { quest: string; missed: string; hp: number; fatigue: number; bossLeft: number };
type Lines = {
  empty: string[];
  next: string[];
  missed: string[];
  exhausted: string[];
  allDone: string[];
  done: string[];
  levelUp: string[];
  bossWon: string[];
  boss: string[];
  noBoss: string[];
};

const LINES: Record<CompanionId, Lines> = {
  rin: {
    empty: ['Nothing on the board? Add a quest and let\'s get moving!', 'Empty quest log. Give me something to cheer for.'],
    next: ['{quest} is up next. Let\'s knock it out!', 'Okay, {quest}. You and me. Go!', 'Start with {quest}. I\'ll keep count.'],
    missed: ['{missed} slipped. It happens. We fix it today, deal?', 'You skipped {missed}, didn\'t you. Redo it and shake off that Fatigue!'],
    exhausted: ['You\'re running on empty. One small quest, then rest. I mean it.'],
    allDone: ['Everything\'s done?! Okay, show-off. Take the evening.', 'Board\'s clear. I\'m so proud I could scream.'],
    done: ['YES. Next one?', 'That\'s what I\'m talking about!', 'Told you that was easy.', 'Look at you go!'],
    levelUp: ['LEVEL UP! I knew it. I KNEW it.'],
    bossWon: ['We beat it! Open that chest, you earned it!'],
    boss: ['{bossLeft} HP left on that thing. Hit it with {quest}.', 'The boss shows up Saturday. Let\'s make it cry first.'],
    noBoss: ['No key quests this week, so no boss. Mark the big stuff as key and we\'ll have a fight.'],
  },
  kael: {
    empty: ['An empty log is not peace. It is avoidance. Write down what you owe.'],
    next: ['{quest}. Begin. Now.', 'You know what comes first: {quest}.', '{quest} will not finish itself. Neither will you, standing there.'],
    missed: ['You let {missed} rot and took damage for it. Sloppy. Close the wound today.', '{missed} was missed. A mage who misses deadlines does not stay a mage.'],
    exhausted: ['You are spent. Finish one small task, then sleep. That is an order.'],
    allDone: ['All done. Acceptable. Rest, and do not get comfortable.'],
    done: ['Acceptable.', 'Better. Do not stop to admire it.', 'Hm. You are learning.', 'Finish before the deadline, not on it.'],
    levelUp: ['A new level. It changes nothing about tomorrow\'s work.'],
    bossWon: ['The beast is down. Take your spoils and stay sharp.'],
    boss: ['The beast has {bossLeft} HP. {quest} will cut it.', 'It feeds on unfinished work. Starve it.'],
    noBoss: ['No key quests, no battle. Mark what truly matters as key.'],
  },
  mochi: {
    empty: ['Mochi is waiting for your first quest... *tail swish*'],
    next: ['Maybe {quest} next? Mochi will sit right here with you.', '*nudges {quest} toward you* Just a little bit at a time?'],
    missed: ['{missed} got missed... that\'s okay. Mochi still loves you. Try again together?'],
    exhausted: ['You look so tired... *curls up on your lap* One tiny quest, then a nap?'],
    allDone: ['*happy spin* You did everything! Mochi is so proud!'],
    done: ['*happy wiggle* Mochi is so proud!', 'Mochi did a little spin for you!', '*purrs* You did it!'],
    levelUp: ['*bounces around* You got stronger!!'],
    bossWon: ['The big scary thing is gone! *puffs up proudly*'],
    boss: ['The big scary thing has {bossLeft} HP... but you have Mochi! Try {quest}?'],
    noBoss: ['No boss this week. Mochi is relieved, honestly.'],
  },
};

function fill(t: string, c: Ctx) {
  return t
    .replace('{quest}', c.quest)
    .replace('{missed}', c.missed)
    .replace('{bossLeft}', String(c.bossLeft));
}

/** Stable pick for a given day so the line doesn't change on every render. */
function pick(arr: string[], seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  return arr[Math.abs(h) % arr.length];
}

function ctx(s: GameState, today: Day): Ctx {
  const open = sortQuests(s.quests, today).filter((q) => !q.doneAt);
  const missed = open.find(isMissed);
  const next = open.find((q) => !isMissed(q)) ?? open[0];
  const keyOpen = bossQuests(s).find((q) => !q.doneAt);
  return {
    quest: (keyOpen ?? next)?.title ?? 'your next quest',
    missed: missed?.title ?? 'a quest',
    hp: s.hero.hp,
    fatigue: s.fatigue,
    bossLeft: bossHpLeft(s),
  };
}

export function greeting(s: GameState, today: Day): string {
  const L = LINES[s.companion];
  const open = s.quests.filter((q) => !q.doneAt);
  const c = ctx(s, today);
  if (s.quests.length === 0) return fill(pick(L.empty, today), c);
  if (s.hero.hp === 0) return fill(pick(L.exhausted, today), c);
  if (open.some(isMissed)) return fill(pick(L.missed, today), c);
  if (open.length === 0) return fill(pick(L.allDone, today), c);
  const next = sortQuests(s.quests, today).find((q) => !q.doneAt)!;
  return fill(pick(L.next, today), { ...c, quest: next.title });
}

export function bossLine(s: GameState, today: Day): string {
  const L = LINES[s.companion];
  const c = ctx(s, today);
  if (bossQuests(s).length === 0) return fill(pick(L.noBoss, today), c);
  if (bossHpLeft(s) === 0) return fill(pick(L.bossWon, today), c);
  return fill(pick(L.boss, today), c);
}

export function reaction(id: CompanionId, kind: 'done' | 'levelUp' | 'bossWon', seed: string): string {
  return pick(LINES[id][kind], seed);
}
