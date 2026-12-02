import { useEffect, useRef, useState } from 'react';
import { SIZE_INFO, STATS, STAT_INFO } from '../game/content';
import { addDays, weekStartOf } from '../game/dates';
import type { QuestInput } from '../game/engine';
import type { Day, Quest, Size } from '../game/types';

interface Props {
  today: Day;
  quest: Quest | null;
  onSave: (input: QuestInput) => void;
  onDelete?: () => void;
  onClose: () => void;
}

const SIZES: Size[] = ['S', 'M', 'L'];

export function QuestSheet({ today, quest, onSave, onDelete, onClose }: Props) {
  const [title, setTitle] = useState(quest?.title ?? '');
  const [stat, setStat] = useState(quest?.stat ?? 'INT');
  const [size, setSize] = useState<Size>(quest?.size ?? 'M');
  const [due, setDue] = useState<Day | ''>(quest ? quest.due ?? '' : today);
  const [key, setKey] = useState(quest?.key ?? false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!quest) titleRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [quest, onClose]);

  const saturday = addDays(weekStartOf(today), 5);
  const quick: [string, Day | ''][] = [
    ['Today', today],
    ['Tomorrow', addDays(today, 1)],
    ...(saturday > addDays(today, 1) ? [['Saturday', saturday] as [string, Day]] : []),
    ['Next week', addDays(weekStartOf(today), 7)],
    ['No date', ''],
  ];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Give the quest a name.');
      titleRef.current?.focus();
      return;
    }
    onSave({ title, stat, size, due: due || null, key: key && !!due });
  };

  return (
    <div className="scrim" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <form className="sheet" onSubmit={submit} aria-labelledby="qs-title" role="dialog" aria-modal="true">
        <h2 id="qs-title">{quest ? 'Edit quest' : 'New quest'}</h2>

        <div className="fieldset">
          <label htmlFor="qs-name">What needs doing</label>
          <input id="qs-name" ref={titleRef} className="input" value={title} maxLength={120}
            placeholder="Finish Bio research report" autoComplete="off"
            onChange={(e) => { setTitle(e.target.value); setError(''); }} />
          {error && <span className="err" role="alert">{error}</span>}
        </div>

        <fieldset className="fieldset">
          <legend>Life area</legend>
          <div className="seg" style={{ '--n': 5 } as React.CSSProperties}>
            {STATS.map((s) => (
              <button key={s} type="button" aria-pressed={stat === s} onClick={() => setStat(s)}>
                {STAT_INFO[s].area}<small>{s}</small>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="fieldset">
          <legend>Size</legend>
          <div className="seg" style={{ '--n': 3 } as React.CSSProperties}>
            {SIZES.map((s) => (
              <button key={s} type="button" aria-pressed={size === s} onClick={() => setSize(s)}>
                {SIZE_INFO[s].label} · {SIZE_INFO[s].xp} XP<small>{SIZE_INFO[s].hint}</small>
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="fieldset">
          <legend>Due</legend>
          <div className="quick">
            {quick.map(([label, d]) => (
              <button key={label} type="button" aria-pressed={due === d} onClick={() => setDue(d)}>{label}</button>
            ))}
          </div>
          <label htmlFor="qs-due" className="note">Or pick a date</label>
          <input id="qs-due" type="date" className="input" value={due} onChange={(e) => setDue(e.target.value)} />
        </fieldset>

        <label className="check" htmlFor="qs-key">
          <input id="qs-key" type="checkbox" checked={key && !!due} disabled={!due} onChange={(e) => setKey(e.target.checked)} />
          <span>Key quest
            <small>{due ? 'Counts toward the weekly boss. Finishing it deals damage.' : 'Needs a due date to count toward a boss week.'}</small>
          </span>
        </label>

        <div className="actions">
          {onDelete ? (
            confirmDelete
              ? <span className="row"><button type="button" className="btn danger" onClick={onDelete}>Delete quest</button>
                  <button type="button" className="btn ghost" onClick={() => setConfirmDelete(false)}>Keep</button></span>
              : <button type="button" className="link" onClick={() => setConfirmDelete(true)}>Delete</button>
          ) : <span />}
          <span className="row">
            <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn">{quest ? 'Save' : 'Add quest'}</button>
          </span>
        </div>
      </form>
    </div>
  );
}
