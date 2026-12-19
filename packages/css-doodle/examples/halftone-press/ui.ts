// Halftone press: the control panel (screen, ink set, misregistration chips) and the light handle
import { INK_SETS, MISREG, SCREENS } from './halftone.ts';

export interface PanelHandlers {
  ink(i: number): void;
  screen(i: number): void;
  misreg(i: number): void;
}

export interface Panel {
  el: HTMLElement;
  mark(state: { ink: number; screen: number; misreg: number }): void;
}

function group(title: string, labels: readonly string[], onPick: (i: number) => void, signal: AbortSignal, swatch?: (i: number) => string) {
  const wrap = document.createElement('div');
  wrap.className = 'hp-group';
  const h = document.createElement('span');
  h.className = 'hp-title';
  h.textContent = title;
  const row = document.createElement('div');
  row.className = 'hp-row';
  const buttons = labels.map((label, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'hp-chip';
    if (swatch) {
      const s = document.createElement('i');
      s.className = 'hp-sw';
      s.style.background = swatch(i);
      b.append(s);
    }
    b.append(label);
    b.addEventListener('click', () => onPick(i), { signal });
    row.append(b);
    return b;
  });
  wrap.append(h, row);
  const mark = (n: number): void => buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
  return { wrap, mark };
}

export function createPanel(parent: HTMLElement, on: PanelHandlers, signal: AbortSignal): Panel {
  const el = document.createElement('div');
  el.className = 'hp-panel';
  const head = document.createElement('p');
  head.className = 'hp-head';
  head.textContent = 'Drag the sun to relight the plate';
  const ink = group('Inks', INK_SETS.map((s) => s.label), on.ink, signal, (i) => {
    const [a, b, c] = INK_SETS[i]?.inks ?? [];
    return `linear-gradient(90deg, ${a} 0 33%, ${b} 33% 66%, ${c} 66%)`;
  });
  const screen = group('Screen', SCREENS.map((s) => s.label), on.screen, signal);
  const reg = group('Registration', MISREG.map((s) => s.label), on.misreg, signal);
  el.append(head, ink.wrap, screen.wrap, reg.wrap);
  parent.append(el);
  return {
    el,
    mark(s) {
      ink.mark(s.ink);
      screen.mark(s.screen);
      reg.mark(s.misreg);
    },
  };
}
