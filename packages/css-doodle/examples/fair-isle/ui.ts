// Fair Isle's control panel: title, chart host, chips and yarn swatches
import { MOTIF_NAMES, YARNS, type MotifName } from './chart.ts';

export interface Actions {
  motif(name: MotifName): void;
  mirror(): void;
  invert(): void;
  clear(): void;
  yarn(index: number): void;
  swap(): void;
}
export interface PanelState {
  cw: number;
  swap: boolean;
  motif: MotifName | null;
}
export interface Panel {
  el: HTMLElement;
  /** Where the chart's paper frame goes. */
  chartHost: HTMLElement;
  sync(state: PanelState): void;
}

function button(label: string, className: string, onClick: () => void, signal: AbortSignal): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = className;
  b.textContent = label;
  b.addEventListener('click', onClick, { signal });
  return b;
}

function row(label: string, className: string): { wrap: HTMLElement; line: HTMLElement } {
  const wrap = document.createElement('div');
  wrap.className = 'fi-group';
  const cap = document.createElement('span');
  cap.className = 'fi-cap';
  cap.textContent = label;
  const line = document.createElement('div');
  line.className = `fi-line ${className}`;
  wrap.append(cap, line);
  return { wrap, line };
}

export function createPanel(actions: Actions, signal: AbortSignal): Panel {
  const el = document.createElement('section');
  el.className = 'fi-panel';

  const head = document.createElement('header');
  head.className = 'fi-head';
  const h = document.createElement('h2');
  h.textContent = 'Fair Isle';
  const p = document.createElement('p');
  p.textContent = 'Tap the chart to knit the motif. The swatch repeats it, framed by peeries.';
  head.append(h, p);

  const chartHost = document.createElement('div');
  chartHost.className = 'fi-chart-host';

  const tools = document.createElement('div');
  tools.className = 'fi-tools';

  const motifs = row('Motif', 'fi-motifs');
  const motifButtons = new Map<MotifName, HTMLButtonElement>();
  for (const name of MOTIF_NAMES) {
    const b = button(name, 'fi-chip', () => actions.motif(name), signal);
    motifButtons.set(name, b);
    motifs.line.append(b);
  }

  const edit = row('Chart', 'fi-edit');
  edit.line.append(
    button('Mirror', 'fi-chip', actions.mirror, signal),
    button('Invert', 'fi-chip', actions.invert, signal),
    button('Clear', 'fi-chip', actions.clear, signal),
  );

  const yarns = row('Colourway', 'fi-yarns');
  const yarnButtons: HTMLButtonElement[] = [];
  YARNS.forEach((y, i) => {
    const b = button('', 'fi-yarn', () => actions.yarn(i), signal);
    b.title = y.name;
    b.setAttribute('aria-label', `${y.name} colourway`);
    b.style.setProperty('--g', y.ground);
    b.style.setProperty('--m', y.motif);
    yarnButtons.push(b);
    yarns.line.append(b);
  });
  const swapBtn = button('Swap', 'fi-chip fi-swap', actions.swap, signal);
  yarns.line.append(swapBtn);

  tools.append(motifs.wrap, edit.wrap, yarns.wrap);
  el.append(head, chartHost, tools);

  return {
    el,
    chartHost,
    sync(s) {
      for (const [name, b] of motifButtons) b.setAttribute('aria-pressed', String(s.motif === name));
      yarnButtons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === s.cw)));
      swapBtn.setAttribute('aria-pressed', String(s.swap));
    },
  };
}
