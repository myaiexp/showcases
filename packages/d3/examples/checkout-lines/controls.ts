// The panel's controls: tills, busyness, speed, and a new afternoon
import { SPEEDS, TILLS } from './data.ts';

export interface Handlers {
  tills(n: number): void;
  rho(share: number): void;
  speed(minutesPerSecond: number): void;
  fresh(): void;
}

export interface Controls {
  sync(s: { tills: number; rho: number; speed: number }): void;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

function segment<T extends number>(label: string, items: { label: string; value: T }[], pick: (v: T) => void) {
  const wrap = el('div', 'cl-field');
  wrap.append(el('span', 'cl-field-name', label));
  const seg = el('div', 'cl-seg');
  seg.setAttribute('role', 'group');
  seg.setAttribute('aria-label', label);
  const buttons = items.map((item) => {
    const b = el('button', 'cl-seg-btn', item.label);
    b.type = 'button';
    b.addEventListener('click', () => pick(item.value));
    seg.append(b);
    return { value: item.value, b };
  });
  wrap.append(seg);
  const show = (v: number): void => {
    for (const { value, b } of buttons) b.setAttribute('aria-pressed', String(value === v));
  };
  return { wrap, show };
}

export function buildControls(parent: HTMLElement, on: Handlers): Controls {
  const box = el('div', 'cl-controls');
  const tills = segment('Tills', TILLS.map((n) => ({ label: String(n), value: n })), on.tills);
  const speed = segment('Speed', SPEEDS, on.speed);

  const busy = el('label', 'cl-field cl-busy');
  const head = el('span', 'cl-field-head');
  const value = el('b', 'cl-busy-value');
  head.append(el('span', 'cl-field-name', 'Busyness'), value);
  const range = el('input', 'cl-range');
  range.type = 'range';
  range.min = '40';
  range.max = '98';
  range.step = '1';
  range.setAttribute('aria-label', 'Busyness: share of the tills\u2019 capacity in use');
  range.addEventListener('input', () => {
    paint();
    value.textContent = `${range.value}%`;
    on.rho(Number(range.value) / 100);
  });
  const paint = (): void => {
    const share = (Number(range.value) - 40) / 58;
    range.style.setProperty('--fill', `${(share * 100).toFixed(1)}%`);
  };
  busy.append(head, range);

  const fresh = el('button', 'cl-btn', 'New afternoon');
  fresh.type = 'button';
  fresh.addEventListener('click', on.fresh);
  const row = el('div', 'cl-row');
  row.append(speed.wrap, fresh);
  box.append(tills.wrap, busy, row);
  parent.append(box);

  return {
    sync(s) {
      tills.show(s.tills);
      speed.show(s.speed);
      range.value = String(Math.round(s.rho * 100));
      value.textContent = `${Math.round(s.rho * 100)}%`;
      paint();
    },
  };
}
