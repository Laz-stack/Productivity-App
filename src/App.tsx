import { useCallback, useEffect, useRef, useState } from 'react';
import { XP_PER_LEVEL } from './game/content';
import { toDay } from './game/dates';
import {
  addQuest, bossQuests, claimVictory, completeQuest, deleteQuest, newGame, processDay, setCompanion, updateQuest,
} from './game/engine';
import type { DayReport, QuestInput } from './game/engine';
import { reaction } from './game/lines';
import { exportJson, importJson, load, save } from './game/storage';
import type { GameState, OwnedItem, Quest, Stat } from './game/types';
import { ChestReveal } from './components/ChestReveal';
import { QuestSheet } from './components/QuestSheet';
import { BagTab, BossTab, PartyTab, QuestsTab } from './components/Tabs';
import type { TabId } from './components/Tabs';

const pad = (n: number) => String(n).padStart(2, '0');
const todayNow = () => toDay(new Date());

interface Toast { text: string; undo?: GameState; id: number }

const ICONS: Record<TabId, JSX.Element> = {
  quests: <path d="M6 5h12M6 12h12M6 19h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />,
  boss: <path d="M4 18h16M5 18l1-10 4 4 2-6 2 6 4-4 1 10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />,
  bag: <><rect x="4" y="8" width="16" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M9 8V6a3 3 0 016 0v2" fill="none" stroke="currentColor" strokeWidth="2" /></>,
  party: <><circle cx="9" cy="9" r="3" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="17" cy="10" r="2.5" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M3 19c1-3 3.5-5 6-5s5 2 6 5M15 15c2.5 0 4.5 1.5 5.5 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></>,
};
const TAB_LABEL: Record<TabId, string> = { quests: 'Quests', boss: 'Boss', bag: 'Bag', party: 'Party' };

function boot(): { state: GameState; report: DayReport | null } {
  const today = todayNow();
  const { state, report } = processDay(load(today), today);
  const hasNews = report.missed.length > 0 || (report.battle && report.battle.result !== 'none');
  return { state, report: hasNews ? report : null };
}

export default function App() {
  const [{ state: initial, report: initialReport }] = useState(boot);
  const [s, setS] = useState<GameState>(initial);
  const [today, setToday] = useState(todayNow);
  const [report, setReport] = useState<DayReport | null>(initialReport);
  const [tab, setTab] = useState<TabId>('quests');
  const [editing, setEditing] = useState<Quest | 'new' | null>(null);
  const [chest, setChest] = useState<{ owned: OwnedItem; title?: string } | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const [lastStat, setLastStat] = useState<Stat | null>(null);
  const [said, setSaid] = useState<string | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const screenRef = useRef<HTMLElement>(null);
  const toastTimer = useRef<number>();
  const chestTimer = useRef<number>();

  // Save every change.
  useEffect(() => { setSaveFailed(!save(s)); }, [s]);

  // New day while the app is open (or when it comes back from the background).
  useEffect(() => {
    const check = () => {
      const t = todayNow();
      if (t === today) return;
      setToday(t);
      setS((prev) => {
        const { state, report: r } = processDay(prev, t);
        if (r.missed.length || (r.battle && r.battle.result !== 'none')) setReport(r);
        return state;
      });
    };
    const id = window.setInterval(check, 60_000);
    document.addEventListener('visibilitychange', check);
    return () => { window.clearInterval(id); document.removeEventListener('visibilitychange', check); };
  }, [today]);

  const showToast = useCallback((text: string, undo?: GameState) => {
    window.clearTimeout(toastTimer.current);
    const t = { text, undo, id: Date.now() };
    setToast(t);
    toastTimer.current = window.setTimeout(() => setToast((cur) => (cur?.id === t.id ? null : cur)), undo ? 5000 : 2600);
  }, []);

  const go = (id: string) => {
    const before = s;
    const done = completeQuest(s, id, today, new Date().toISOString(), Math.random);
    if (!done) return;
    const { state, result } = done;
    setS(state);
    setLastStat(result.stat);
    const kind = result.bossDefeatedNow ? 'bossWon' : result.levelUp ? 'levelUp' : 'done';
    setSaid(reaction(state.companion, kind, id));
    const parts = [
      result.levelUp ? `Level up · ${pad(state.hero.level)}` : `+${result.xp} XP`,
      `+${result.statGain} ${result.stat}`,
      result.bossDamage ? `${result.bossDamage} boss dmg` : '',
      result.fatigueCleared ? 'Fatigue cleared' : '',
    ].filter(Boolean);
    showToast(parts.join(' · '), before);
    window.clearTimeout(chestTimer.current);
    if (result.chest) chestTimer.current = window.setTimeout(() => setChest({ owned: result.chest! }), 650);
  };

  const undo = () => {
    if (!toast?.undo) return;
    window.clearTimeout(chestTimer.current);
    setS(toast.undo);
    setChest(null);
    setSaid(null);
    setLastStat(null);
    showToast('Undone');
  };

  const claim = (which: 'current' | 'last') => {
    const { state, owned } = claimVictory(s, which, new Date().toISOString(), Math.random);
    setS(state);
    setChest({ owned, title: 'Victory chest' });
  };

  const saveQuest = (input: QuestInput) => {
    if (editing === 'new') {
      setS(addQuest(s, input, new Date().toISOString()));
      showToast(input.key && input.due ? 'Key quest added · the boss grows' : 'Quest added');
    } else if (editing) {
      setS(updateQuest(s, editing.id, input, today));
      showToast('Quest saved');
    }
    setEditing(null);
  };

  const removeQuest = () => {
    if (!editing || editing === 'new') return;
    const before = s;
    setS(deleteQuest(s, editing.id));
    setEditing(null);
    showToast('Quest deleted', before);
  };

  const exportData = () => {
    const blob = new Blob([exportJson(s)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `questbound-backup-${today}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    showToast('Backup exported');
  };

  const importData = async (file: File) => {
    const next = importJson(await file.text());
    if (!next) { showToast('That file is not a Questbound backup'); return; }
    setS(processDay(next, today).state);
    showToast('Backup imported');
  };

  const reset = () => {
    setS(newGame(today));
    setReport(null);
    setSaid(null);
    setTab('quests');
    showToast('Started over');
  };

  const pickTab = (t: TabId) => {
    setTab(t);
    setSaid(null);
    screenRef.current?.scrollTo(0, 0);
  };

  const ticks = 40;
  const filled = Math.round((s.hero.xp / XP_PER_LEVEL) * ticks);
  const keyLeft = bossQuests(s).filter((q) => !q.doneAt).length;

  return (
    <div className="app">
      <main className="screen" ref={screenRef}>
        {saveFailed && <div className="banner alert" role="alert">This browser is not saving your progress. Private browsing or full storage can cause this.</div>}
        {tab === 'quests' && (
          <QuestsTab s={s} today={today} lastStat={lastStat} said={said} report={report}
            onDismissReport={() => setReport(null)} onGo={go} onAdd={() => setEditing('new')} onEdit={setEditing} goTab={pickTab} />
        )}
        {tab === 'boss' && <BossTab s={s} today={today} onGo={go} onEdit={setEditing} onClaim={claim} onAdd={() => setEditing('new')} />}
        {tab === 'bag' && <BagTab s={s} />}
        {tab === 'party' && (
          <PartyTab s={s} onPick={(id) => { setS(setCompanion(s, id)); setSaid(null); }}
            onExport={exportData} onImport={importData} onReset={reset} />
        )}
      </main>

      <div className="dock">
        <div className="pill" role="img" aria-label={`Level ${s.hero.level}, ${s.hero.xp} of ${XP_PER_LEVEL} XP`}>
          <span>LV{pad(s.hero.level)}</span>
          <div className="ticks">{Array.from({ length: ticks }, (_, i) => <i key={i} className={`${i < filled ? 'f' : ''}${i % 10 === 0 ? ' long' : ''}`} />)}</div>
          <b>{s.hero.xp}/{XP_PER_LEVEL} XP</b>
        </div>
        <nav className="tabs" role="tablist" aria-label="Sections">
          {(Object.keys(TAB_LABEL) as TabId[]).map((t) => (
            <button key={t} type="button" role="tab" className="tab" aria-selected={tab === t} onClick={() => pickTab(t)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">{ICONS[t]}</svg>{TAB_LABEL[t]}
              {t === 'boss' && keyLeft > 0 && <span className="n" aria-label={`${keyLeft} key quests left`}>{keyLeft}</span>}
            </button>
          ))}
        </nav>
      </div>

      {editing && (
        <QuestSheet today={today} quest={editing === 'new' ? null : editing} onSave={saveQuest}
          onDelete={editing === 'new' ? undefined : removeQuest} onClose={() => setEditing(null)} />
      )}
      {chest && <ChestReveal owned={chest.owned} title={chest.title} onClose={() => setChest(null)} />}
      {toast && (
        <div className={`toast${toast.undo ? '' : ' solo'}`} role="status">
          <span>{toast.text}</span>
          {toast.undo && <button type="button" onClick={undo}>Undo</button>}
        </div>
      )}
    </div>
  );
}
