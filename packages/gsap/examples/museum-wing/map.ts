// Museum Wing minimap: a floor plan with a "you are here" marker, plus previous / next buttons
import { ROOMS } from './data.ts';

export interface Minimap {
  el: HTMLElement;
  /** Lay the plan out from the rooms' extents within the hall (px) */
  setLayout(spans: { left: number; width: number }[], hallWidth: number): void;
  /** Move the marker for a scroll position (px) and a stage width (px) */
  update(scroll: number, stageW: number): void;
}

const button = (cls: string, label: string, text: string, fn: () => void, parent: Element, signal: AbortSignal): HTMLButtonElement => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = cls;
  b.textContent = text;
  b.setAttribute('aria-label', label);
  b.addEventListener('click', fn, { signal });
  parent.append(b);
  return b;
};

export function buildMinimap(o: { onRoom: (i: number) => void; onStep: (dir: number) => void; signal: AbortSignal }): Minimap {
  const el = document.createElement('div');
  el.className = 'mw-hud';
  const plan = document.createElement('div');
  plan.className = 'mw-map';
  plan.setAttribute('role', 'group');
  plan.setAttribute('aria-label', 'Floor plan of the North Wing');
  const rooms = ROOMS.map((room, i) => {
    const b = button('mw-mroom', `Go to room ${room.numeral}, ${room.name}`, room.numeral, () => o.onRoom(i), plan, o.signal);
    b.title = room.name;
    b.style.setProperty('--wall', room.wall);
    return b;
  });
  const you = document.createElement('span');
  you.className = 'mw-you';
  plan.append(you);
  el.append(plan);
  const steps = document.createElement('div');
  steps.className = 'mw-steps';
  button('mw-step', 'Previous painting', '\u2039', () => o.onStep(-1), steps, o.signal);
  button('mw-step', 'Next painting', '\u203a', () => o.onStep(1), steps, o.signal);
  el.append(steps);

  let spans: { left: number; width: number }[] = [];
  let hallW = 1;
  let active = -1;
  return {
    el,
    setLayout(s, w) {
      spans = s;
      hallW = w;
      s.forEach((r, i) => rooms[i]?.style.setProperty('flex-grow', String(Math.round(r.width))));
    },
    update(scroll, stageW) {
      const x = Math.min(1, Math.max(0, (scroll + stageW / 2) / hallW)) * hallW;
      you.style.setProperty('--you', String(x / hallW));
      const now = Math.max(0, spans.findLastIndex((r) => x >= r.left - 1));
      if (now !== active) {
        active = now;
        rooms.forEach((b, i) => b.classList.toggle('here', i === now));
      }
    },
  };
}
