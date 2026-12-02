import { useRef, useState } from 'react';
import { COMPANIONS, MAX_HP, PITY_LIMIT, SIZE_INFO, STATS, STAT_INFO, bossName, companionById, itemById } from '../game/content';
import { addDays, dueLabel, weekStartOf, weekdayShort } from '../game/dates';
import {
  baseXp, bossDefeated, bossHpLeft, bossMaxHp, bossQuests, currentStreak, damageFor, doneThisWeek,
  hasUnclaimedVictory, isMissed, sortQuests,
} from '../game/engine';
import type { DayReport } from '../game/engine';
import { bossLine, greeting } from '../game/lines';
import type { CompanionId, Day, GameState, Quest, Rarity, Stat } from '../game/types';
import { BOSS_ART, COMPANION_ART, gemArt } from './art';
import { DotField } from './DotField';

const pad = (n: number) => String(n).padStart(2, '0');

function QuestRow({ q, s, today, showDamage, onGo, onEdit }: {
  q: Quest; s: GameState; today: Day; showDamage?: boolean; onGo: (id: string) => void; onEdit: (q: Quest) => void;
}) {
  const missed = isMissed(q);
  const hits = q.key && bossQuests(s).some((b) => b.id === q.id);
  let meta: React.ReactNode;
  if (q.doneAt) meta = `Done · +${q.xpGained ?? 0} XP`;
  else if (missed) meta = `Missed ${dueLabel(q.missedOn!, today)} · redo for half XP`;
  else {
    const reward = showDamage ? `${damageFor(q, s.stats)} dmg` : `+${baseXp(q)} XP`;
    meta = <>{STAT_INFO[q.stat].area}{q.due ? ` · due ${dueLabel(q.due, today)}` : ''} · {reward}{hits && !showDamage ? <> · <span className="hit">hits boss</span></> : null}</>;
  }
  return (
    <div className={`q${q.doneAt ? ' done' : ''}${missed ? ' missed' : ''}`}>
      <button type="button" className="q-main" onClick={() => onEdit(q)} aria-label={`Edit ${q.title}`}>
        <span className="code">{q.stat}</span>
        <span><span className="t" style={{ display: 'block' }}>{q.title}</span><span className="m">{meta}</span></span>
      </button>
      <button type="button" className="go" disabled={!!q.doneAt} onClick={() => onGo(q.id)}
        aria-label={q.doneAt ? `${q.title} is done` : `Finish ${q.title}`}>
        {q.doneAt ? 'Done' : missed ? 'Redo' : 'Go'}
      </button>
    </div>
  );
}

const PlusIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
);

export function StatRow({ s, lastStat }: { s: GameState; lastStat: Stat | null }) {
  return (
    <div className="days" aria-label="Stats">
      {STATS.map((k) => (
        <div key={k} className={`day${lastStat === k ? ' on up' : ''}`} title={STAT_INFO[k].name}>
          <b>{s.stats[k]}</b>{k}
        </div>
      ))}
    </div>
  );
}

/* ---------------- Quests ---------------- */

export function QuestsTab({ s, today, lastStat, said, report, onDismissReport, onGo, onAdd, onEdit, goTab }: {
  s: GameState; today: Day; lastStat: Stat | null; said: string | null; report: DayReport | null;
  onDismissReport: () => void; onGo: (id: string) => void; onAdd: () => void; onEdit: (q: Quest) => void;
  goTab: (t: TabId) => void;
}) {
  const list = sortQuests(s.quests, today);
  const open = list.filter((q) => !q.doneAt).length;
  const comp = companionById(s.companion);
  const keyCount = bossQuests(s).length;
  const hpLeft = bossHpLeft(s);
  const [name, title] = bossName(s.boss.level);
  const streak = currentStreak(s, today);
  const exhausted = s.hero.hp === 0;

  return (
    <>
      <header className="head">
        <h1>Quests<span>{open} open · {doneThisWeek(s, today)} done</span></h1>
        <button type="button" className="add" onClick={onAdd} aria-label="Add quest"><PlusIcon /></button>
      </header>

      {report && (report.missed.length > 0 || report.battle) && (
        <div className={`banner${report.hpLost ? ' alert' : ''}`} role="status">
          <h3>While you were away</h3>
          <ul>
            {report.missed.map((q) => <li key={q.id}>Missed {q.title} · −8 HP</li>)}
            {report.battle?.result === 'lost' && <li>Lost to {report.battle.name} · −15 HP</li>}
            {report.battle?.result === 'won' && <li>Beat {report.battle.name}. Your chest is on the Boss tab.</li>}
            {report.missed.length > 0 && <li>Fatigue: −10% XP until you finish 2 quests</li>}
          </ul>
          <button type="button" className="link" onClick={onDismissReport}>Got it</button>
        </div>
      )}

      <div className="field"><DotField art={COMPANION_ART[s.companion]} cell={5} shift={10} reveal={700} label={comp.name} /></div>

      <div className="vitals">
        <div>
          <div className="big"><b>{pad(s.hero.hp)}</b><span>/{MAX_HP}</span></div>
          <div className="sub"><b>HP</b>
            {exhausted ? <> · <span className="warn">Exhausted: half XP until healed</span></>
              : s.fatigue > 0 ? <> · <span className="warn">Fatigue −10% XP · {s.fatigue} to clear</span></>
              : streak > 1 ? ` · ${streak}-day streak` : ' · Spellscholar'}
          </div>
        </div>
        <div className="lv">
          <div className="big"><b>{pad(s.hero.level)}</b></div>
          <div className="sub">Level</div>
        </div>
      </div>

      <div className="duo">
        <button type="button" className="card signal" onClick={() => goTab('boss')}>
          <h3>{keyCount === 0 ? 'No boss yet' : hpLeft === 0 ? 'Boss defeated' : weekdayShort(today) === 'Sat' || weekdayShort(today) === 'Sun' ? 'Boss is here' : 'Boss arrives Saturday'}</h3>
          {keyCount === 0
            ? <p>Mark a quest as key to summon this week's boss.</p>
            : <div><div className="big"><b>{hpLeft}</b><span>hp</span></div><div className="sub">{name}, {title}</div></div>}
        </button>
        <div className="card plain">
          <div><h3>{comp.name}</h3><div className="who">{comp.role}</div></div>
          <p>{said ?? greeting(s, today)}</p>
          <button type="button" className="link" onClick={() => goTab('party')}>Change companion</button>
        </div>
      </div>

      <div className="listhead"><h2>Quest log</h2><span>Missed first, then by due date</span></div>
      {list.length === 0 ? (
        <div className="empty">
          <b>No quests yet.</b>
          <span>Add anything you need to do: an assignment, a bill, a workout, a call. Finishing it earns XP and chests.</span>
          <button type="button" className="btn" onClick={onAdd}>Add your first quest</button>
        </div>
      ) : (
        <div className="list">
          {list.map((q) => <QuestRow key={q.id} q={q} s={s} today={today} onGo={onGo} onEdit={onEdit} />)}
        </div>
      )}

      <StatRow s={s} lastStat={lastStat} />
    </>
  );
}

/* ---------------- Boss ---------------- */

export function BossTab({ s, today, onGo, onEdit, onClaim, onAdd }: {
  s: GameState; today: Day; onGo: (id: string) => void; onEdit: (q: Quest) => void;
  onClaim: (which: 'current' | 'last') => void; onAdd: () => void;
}) {
  const [name, title] = bossName(s.boss.level);
  const max = bossMaxHp(s);
  const left = bossHpLeft(s);
  const won = bossDefeated(s);
  const quests = bossQuests(s);
  const open = quests.filter((q) => !q.doneAt);
  const n = 48;
  const alive = max ? Math.round((left / max) * n) : 0;
  const ws = weekStartOf(today);
  const week = Array.from({ length: 7 }, (_, i) => addDays(ws, i));

  return (
    <>
      <header className="head"><h1>{name}<span>{title}</span></h1></header>
      <div className="field tall"><DotField art={BOSS_ART} cell={5} fit={0.98} reveal={900} label={`${name}, ${title}`} /></div>

      {hasUnclaimedVictory(s) && (
        <button type="button" className="card signal" style={{ minHeight: 0 }} onClick={() => onClaim('last')}>
          <h3>You beat {s.lastBattle!.name} last week</h3><span className="link">Open victory chest</span>
        </button>
      )}

      {quests.length === 0 ? (
        <div className="empty">
          <b>No boss this week.</b>
          <span>Bosses grow from key quests due this week. Mark the things that really matter as key, then finish them to deal damage. Finish them all and you always win.</span>
          <button type="button" className="btn" onClick={onAdd}>Add a key quest</button>
        </div>
      ) : (
        <>
          <div className="vitals">
            <div>
              <div className="big"><b>{pad(left)}</b><span>/{max}</span></div>
              <div className="sub">{won ? <><b>Defeated</b> · well fought</> : <><b>HP</b> · level {s.boss.level} · fight ends Sunday night</>}</div>
            </div>
          </div>
          <div className="bars" role="img" aria-label={`Boss HP ${left} of ${max}`}>
            {Array.from({ length: n }, (_, i) => <i key={i} className={i < alive ? '' : 'gone'} />)}
            {!won && <span className="now" style={{ left: `calc(8px + ${alive / n} * (100% - 16px))` }} />}
          </div>
          <div className="days" style={{ '--n': 7 } as React.CSSProperties}>
            {week.map((d) => (
              <div key={d} className={`day${weekdayShort(d) === 'Sat' ? ' on' : ''}${d === today ? ' today' : ''}`}>
                <b>{Number(d.slice(8))}</b>{weekdayShort(d) === 'Sat' ? 'Boss' : weekdayShort(d)}
              </div>
            ))}
          </div>
          {won ? (
            s.boss.claimed
              ? <p className="sub">Chest opened. The next boss comes Monday, one level stronger.</p>
              : <button type="button" className="card signal" style={{ minHeight: 0 }} onClick={() => onClaim('current')}>
                  <h3>Victory chest</h3><span className="sub">SR guaranteed, 25% SSR</span><span className="link">Open it</span>
                </button>
          ) : (
            <div className="duo">
              <div className="card signal"><h3>Win by Sunday night</h3><span className="sub">SR chest guaranteed, 25% SSR</span></div>
              <div className="card plain"><h3>If you lose</h3><p>You take 15 HP and next week's boss is a level stronger.</p></div>
            </div>
          )}
          <div className="card plain" style={{ minHeight: 0 }}>
            <div><h3>{companionById(s.companion).name}</h3></div><p>{bossLine(s, today)}</p>
          </div>
          <div className="listhead"><h2>Key quests</h2><span>{open.length} left · damage shown</span></div>
          <div className="list">
            {sortQuests(quests, today).concat(quests.filter((q) => q.doneAt && q.doneAt.slice(0, 10) !== today))
              .map((q) => <QuestRow key={q.id} q={q} s={s} today={today} showDamage onGo={onGo} onEdit={onEdit} />)}
          </div>
        </>
      )}
      {s.lastBattle && s.lastBattle.result !== 'none' && !hasUnclaimedVictory(s) && (
        <p className="note">Last week: {s.lastBattle.result === 'won' ? 'beat' : 'lost to'} {s.lastBattle.name}.</p>
      )}
    </>
  );
}

/* ---------------- Bag ---------------- */

export function BagTab({ s }: { s: GameState }) {
  const groups = new Map<string, number>();
  for (const o of s.bag) groups.set(o.itemId, (groups.get(o.itemId) ?? 0) + 1);
  const order: Rarity[] = ['SSR', 'SR', 'R'];
  const items = [...groups.entries()]
    .map(([id, count]) => ({ def: itemById(id)!, count }))
    .filter((x) => x.def)
    .sort((a, b) => order.indexOf(a.def.rarity) - order.indexOf(b.def.rarity));
  const hot = s.pity >= PITY_LIMIT - 1;

  return (
    <>
      <header className="head"><h1>Bag<span>{s.bag.length} {s.bag.length === 1 ? 'item' : 'items'}</span></h1></header>
      <div>
        <div className="listhead" style={{ margin: '0 0 6px' }}><h2>Chest luck</h2><span>SSR guaranteed at {PITY_LIMIT}</span></div>
        <div className="bars" style={{ height: 40 }} role="img" aria-label={`${s.pity} of ${PITY_LIMIT} chests toward a guaranteed SSR`}>
          {Array.from({ length: PITY_LIMIT }, (_, i) => <i key={i} className={i < s.pity ? (hot ? 'hot' : '') : 'gone'} />)}
        </div>
        <p className="sub" style={{ margin: '6px 0 0' }}><b>{s.pity}/{PITY_LIMIT}</b> · Rates R 80% · SR 17% · SSR 3% · Big quests always drop a chest</p>
      </div>
      {items.length === 0 ? (
        <div className="empty"><b>Your bag is empty.</b><span>Finish quests to open chests. Items boost your stats or heal you the moment you get them.</span></div>
      ) : (
        <div className="grid">
          {items.map(({ def, count }) => (
            <div className="item" key={def.id}>
              <DotField art={gemArt(def.rarity)} cell={4} />
              <span className={`r${def.rarity === 'SSR' ? ' ssr' : ''}`}>{def.rarity}{count > 1 ? ` ×${count}` : ''}</span>
              {def.name}<small>{def.text}</small>
            </div>
          ))}
        </div>
      )}
      <p className="note">Size guide: small quests {SIZE_INFO.S.xp} XP, medium {SIZE_INFO.M.xp} XP, big {SIZE_INFO.L.xp} XP and +3 to the stat.</p>
    </>
  );
}

/* ---------------- Party ---------------- */

export function PartyTab({ s, onPick, onExport, onImport, onReset }: {
  s: GameState; onPick: (id: CompanionId) => void; onExport: () => void;
  onImport: (file: File) => void; onReset: () => void;
}) {
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  return (
    <>
      <header className="head"><h1>Party<span>Who travels with you</span></h1></header>
      <div className="party">
        {COMPANIONS.map((c) => (
          <button key={c.id} type="button" className="pc" aria-pressed={s.companion === c.id} onClick={() => onPick(c.id)}>
            <DotField art={COMPANION_ART[c.id]} cell={4} />
            <div><h3>{c.name}</h3><div className="role">{c.role}</div><p>{c.desc}</p></div>
            <span className="tag">{s.companion === c.id ? 'With you' : 'Choose'}</span>
          </button>
        ))}
      </div>

      <section className="data" aria-labelledby="data-h">
        <h2 id="data-h">Your data</h2>
        <p>Everything is saved in this browser on this device. Export a backup to move it to another device or keep it safe.</p>
        <div className="row">
          <button type="button" className="btn" onClick={onExport}>Export backup</button>
          <button type="button" className="btn ghost" onClick={() => fileRef.current?.click()}>Import backup</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden
            onChange={(e) => { const f = e.target.files?.[0]; if (f) onImport(f); e.target.value = ''; }} />
        </div>
        {confirmReset ? (
          <div className="row">
            <button type="button" className="btn danger" onClick={() => { setConfirmReset(false); onReset(); }}>Erase everything</button>
            <button type="button" className="btn ghost" onClick={() => setConfirmReset(false)}>Keep my data</button>
          </div>
        ) : (
          <button type="button" className="link" onClick={() => setConfirmReset(true)}>Start over</button>
        )}
      </section>

      <section className="data" aria-labelledby="install-h">
        <h2 id="install-h">Put it on your home screen</h2>
        <p>iPhone: open in Safari, tap Share, then Add to Home Screen. Android: open in Chrome, tap the menu, then Install app.</p>
      </section>
    </>
  );
}

export type TabId = 'quests' | 'boss' | 'bag' | 'party';
