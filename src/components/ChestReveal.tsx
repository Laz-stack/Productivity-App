import { useEffect, useRef } from 'react';
import { itemById } from '../game/content';
import type { OwnedItem } from '../game/types';
import { gemArt } from './art';
import { DotField } from './DotField';

const STARS = { R: 'R · 3 star', SR: 'SR · 4 star', SSR: 'SSR · 5 star' };

export function ChestReveal({ owned, title, onClose }: { owned: OwnedItem; title?: string; onClose: () => void }) {
  const item = itemById(owned.itemId);
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => { btn.current?.focus(); }, []);
  if (!item) return null;
  return (
    <div className="reveal" role="dialog" aria-modal="true" aria-labelledby="cr-name">
      {title && <p className="sub"><b>{title}</b></p>}
      <h2 id="cr-name">{item.name}<span>{STARS[item.rarity]} · {item.text}</span></h2>
      <div className="field">
        <DotField art={gemArt(item.rarity)} cell={7} fit={0.8} reveal={1100} label={`${item.rarity} item: ${item.name}`} />
      </div>
      <button ref={btn} type="button" className="collect" onClick={onClose}>Collect</button>
    </div>
  );
}
