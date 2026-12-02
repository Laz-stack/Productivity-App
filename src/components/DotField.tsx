import { useEffect, useRef } from 'react';

interface Props {
  /** Greyscale SVG to render as dots; null draws only the empty grid. */
  art: string | null;
  /** Grid pitch in CSS pixels. */
  cell?: number;
  /** Share of the field the subject may fill (0–1). */
  fit?: number;
  /** Move the subject this many cells right. */
  shift?: number;
  /** Milliseconds for the dots to appear; 0 draws at once. */
  reveal?: number;
  label?: string;
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const cache = new Map<string, Uint8ClampedArray | null>();

function sample(art: string, cols: number, rows: number): Promise<Uint8ClampedArray | null> {
  const key = `${cols}x${rows}:${art}`;
  if (cache.has(key)) return Promise.resolve(cache.get(key)!);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = cols;
      c.height = rows;
      const x = c.getContext('2d')!;
      x.fillStyle = '#fff';
      x.fillRect(0, 0, cols, rows);
      const s = Math.min(cols / img.width, rows / img.height);
      const w = img.width * s;
      const h = img.height * s;
      x.filter = 'blur(0.7px)'; // soft edges so the figure thins into the grid
      x.drawImage(img, (cols - w) / 2, (rows - h) / 2, w, h);
      let data: Uint8ClampedArray | null = null;
      try { data = x.getImageData(0, 0, cols, rows).data; } catch { data = null; }
      cache.set(key, data);
      resolve(data);
    };
    img.onerror = () => resolve(null);
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(art);
  });
}

export function DotField({ art, cell = 6, fit = 0.92, shift = 0, reveal = 0, label }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const revealed = useRef<string | null>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    let raf = 0;
    let cancelled = false;
    let gen = 0;

    const draw = async () => {
      const my = ++gen;
      const W = cv.clientWidth;
      const H = cv.clientHeight;
      if (!W || !H) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      const g = cv.getContext('2d')!;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const css = getComputedStyle(cv);
      const ink = css.getPropertyValue('--ink').trim() || '#111';
      const dot = css.getPropertyValue('--dot').trim() || '#a9a59f';
      const cols = Math.floor(W / cell);
      const rows = Math.floor(H / cell);
      const ox = (W - cols * cell) / 2;
      const oy = (H - rows * cell) / 2;
      const grid = () => {
        g.clearRect(0, 0, W, H);
        g.fillStyle = dot;
        for (let r = 0; r < rows; r++)
          for (let c = 0; c < cols; c++) g.fillRect(ox + c * cell + cell / 2 - 0.6, oy + r * cell + cell / 2 - 0.6, 1.2, 1.2);
      };
      grid();
      if (!art) return;
      const ac = Math.round(cols * fit);
      const ar = Math.round(rows * fit);
      const data = await sample(art, ac, ar);
      if (!data || cancelled || my !== gen) return;
      const sx = Math.floor((cols - ac) / 2) + shift;
      const sy = rows - ar;
      const marks: [number, number, number][] = [];
      for (let r = 0; r < ar; r++)
        for (let c = 0; c < ac; c++) {
          const i = (r * ac + c) * 4;
          const d = 1 - (data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11) / 255;
          if (d < 0.12) continue;
          if (d < 0.5 && d * 2 < (BAYER[(r % 4) * 4 + (c % 4)] + 0.5) / 16) continue;
          marks.push([sx + c, sy + r, d]);
        }
      const maxR = cell * 0.5 - 0.2;
      const ground = css.getPropertyValue('--ground').trim() || '#c9c6c1';
      const paint = (n: number) => {
        for (let j = 0; j < n; j++) {
          const [c, r, d] = marks[j];
          const x = ox + c * cell + cell / 2;
          const y = oy + r * cell + cell / 2;
          g.fillStyle = ground;
          g.fillRect(x - cell / 2, y - cell / 2, cell, cell);
          g.fillStyle = ink;
          g.beginPath();
          g.arc(x, y, Math.max(0.9, maxR * Math.min(1, 0.35 + d * 0.75)), 0, Math.PI * 2);
          g.fill();
        }
      };
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reveal || reduced || revealed.current === art) {
        paint(marks.length);
        revealed.current = art;
        return;
      }
      revealed.current = art;
      for (let j = marks.length - 1; j > 0; j--) {
        const k = Math.floor(Math.random() * (j + 1));
        [marks[j], marks[k]] = [marks[k], marks[j]];
      }
      const t0 = performance.now();
      const step = (t: number) => {
        if (cancelled || my !== gen) return;
        const p = Math.min(1, (t - t0) / reveal);
        grid();
        paint(Math.floor(marks.length * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };

    // The observer fires once on attach, which does the first draw.
    const ro = new ResizeObserver(() => { cancelAnimationFrame(raf); draw(); });
    ro.observe(cv);
    return () => { cancelled = true; cancelAnimationFrame(raf); ro.disconnect(); };
  }, [art, cell, fit, shift, reveal]);

  return <canvas ref={ref} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} />;
}
