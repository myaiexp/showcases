// Orrery HUD: the masthead, speed control, back button and the info plate (full view only)
import { PLANETS, SPEEDS } from './data.ts';

export interface Hud {
  root: HTMLElement;
  date: HTMLElement;
  back: HTMLButtonElement;
  speeds: HTMLButtonElement[];
  plate: HTMLElement;
  plateLines: HTMLElement[]; // the lines that reveal in a stagger
  show: (index: number) => void; // fills the plate for planet `index`
  markSpeed: (rate: number | null) => void;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text = '', parent?: Element): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = cls;
  node.textContent = text;
  parent?.append(node);
  return node;
}

const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI'];

export function buildHud(host: HTMLElement): Hud {
  const root = el('div', 'hud');
  const mast = el('header', 'mast', '', root);
  el('h2', 'title', 'Orrery', mast);
  const date = el('p', 'date', '', mast);

  const back = el('button', 'back', 'Back', root);
  back.type = 'button';
  back.setAttribute('aria-label', 'Back to the whole orrery');
  back.tabIndex = -1;
  el('p', 'hint', 'Drag a planet or the dial to turn time · click a planet to focus it · space pauses', root);

  const group = el('div', 'speeds', '', root);
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', 'Playback speed');
  const speeds = SPEEDS.map(s => {
    const b = el('button', 'speed', s.label, group);
    b.type = 'button';
    b.dataset.rate = String(s.rate);
    b.title = `${s.label} (${s.key})`;
    return b;
  });

  const plate = el('aside', 'plate', '', root);
  plate.setAttribute('aria-live', 'polite');
  const plateLines = [el('p', 'tag', '', plate), el('h3', 'pname', '', plate), el('p', 'pspan', '', plate), el('p', 'plore', '', plate)];

  host.append(root);
  return {
    root, date, back, speeds, plate, plateLines,
    show(index) {
      const p = PLANETS[index]!;
      plateLines[0]!.textContent = `Wheel ${NUMERALS[index]}${p.moon ? ` · carries ${p.moon.name}` : ''}`;
      plateLines[1]!.textContent = p.name;
      plateLines[2]!.textContent = `Year of ${p.span}`;
      plateLines[3]!.textContent = p.lore;
    },
    markSpeed(rate) {
      speeds.forEach(b => b.setAttribute('aria-pressed', String(rate !== null && Number(b.dataset.rate) === rate)));
    },
  };
}
