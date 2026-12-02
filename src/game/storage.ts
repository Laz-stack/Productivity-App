import { newGame } from './engine';
import type { Day, GameState } from './types';

/**
 * Data lives in this browser only. Everything goes through load/save so a sync
 * backend can replace this module later without touching the game rules.
 */
const KEY = 'questbound:v1';

export function isGameState(x: unknown): x is GameState {
  if (!x || typeof x !== 'object') return false;
  const s = x as Partial<GameState>;
  return s.version === 1 && !!s.hero && !!s.stats && Array.isArray(s.quests) && Array.isArray(s.bag) && !!s.boss;
}

export function load(today: Day): GameState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (isGameState(parsed)) return parsed;
    }
  } catch {
    /* unreadable storage: start fresh */
  }
  return newGame(today);
}

export function save(s: GameState): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
    return true;
  } catch {
    return false;
  }
}

export function exportJson(s: GameState): string {
  return JSON.stringify(s, null, 2);
}

export function importJson(text: string): GameState | null {
  try {
    const parsed = JSON.parse(text);
    return isGameState(parsed) ? parsed : null;
  } catch {
    return null;
  }
}
