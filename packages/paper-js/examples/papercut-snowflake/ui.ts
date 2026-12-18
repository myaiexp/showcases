// Overlay controls: cut tools, undo, paper colours, unfold and SVG export (full view only)
import type { Stage } from '../../shared/stage.ts';
import type { Cutter, CutTool } from './cutting.ts';
import type { Flake } from './flake.ts';
import type { Wedge } from './wedge.ts';

export const PAPERS = [
  { name: 'Snow', hex: '#f6f2ea' },
  { name: 'Ice', hex: '#bfe0f3' },
  { name: 'Rose', hex: '#f3c3cc' },
] as const;

export interface Ui {
  /** Re-reads the state of wedge and flake into the buttons and the caption. */
  refresh(): void;
  /** Notes that a cut went through (it changes the caption). */
  cut(): void;
  /** Heights the bars and the caption really take now (the caption wraps on narrow canvases). */
  reserve(): { top: number; bottom: number };
}

interface Parts {
  stage: Stage;
  wedge: Wedge;
  cutter: Cutter;
  flake: Flake;
  /** Called after every refresh, when the caption may have changed height. */
  onMeasure?: () => void;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, parent: HTMLElement, text = ''): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = cls;
  if (text) node.textContent = text;
  parent.append(node);
  return node;
}

export function buildUi({ stage, wedge, cutter, flake, onMeasure }: Parts): Ui {
  const top = el('div', 'bar top', stage.frame);
  const bottom = el('div', 'bar bottom', stage.frame);
  const caption = el('div', 'caption', stage.frame);
  const on = (node: HTMLElement, fn: () => void): void => node.addEventListener('click', () => stage.run(fn));

  const tools = new Map<CutTool, HTMLButtonElement>();
  const toolRow = el('div', 'group', top);
  const addTool = (tool: CutTool, label: string, icon: string): void => {
    const b = el('button', `btn tool ${tool}`, toolRow);
    b.type = 'button';
    b.setAttribute('aria-label', label);
    b.title = label;
    if (icon) el('span', `ico ${icon}`, b);
    else b.append('Lasso');
    on(b, () => {
      cutter.tool = tool;
      ui.refresh();
    });
    tools.set(tool, b);
  };
  addTool('lasso', 'Lasso cut: drag around the part to remove', '');
  addTool('triangle', 'Triangle notch: tap the paper', 'tri');
  addTool('circle', 'Round notch: tap the paper', 'dot');
  addTool('diamond', 'Diamond notch: tap the paper', 'dia');

  const undo = el('button', 'btn', top, 'Undo');
  undo.type = 'button';
  on(undo, () => {
    if (flake.state === 'folded') wedge.undo();
  });

  const swatches = el('div', 'group', bottom);
  const swatchButtons = PAPERS.map((p) => {
    const b = el('button', 'btn swatch', swatches);
    b.type = 'button';
    b.title = `${p.name} paper`;
    b.setAttribute('aria-label', `${p.name} paper`);
    b.style.setProperty('--paper', p.hex);
    el('span', 'chip', b);
    on(b, () => {
      wedge.recolor(p.hex);
      ui.refresh();
    });
    return b;
  });

  const unfold = el('button', 'btn primary', bottom);
  unfold.type = 'button';
  on(unfold, () => {
    if (flake.state === 'folded') flake.unfold();
    else flake.fold();
  });

  const save = el('button', 'btn', bottom, 'SVG');
  save.type = 'button';
  save.title = 'Export the flake as one SVG path';
  const urls = new Set<string>();
  stage.onDispose(() => {
    for (const url of urls) URL.revokeObjectURL(url);
    urls.clear();
  });
  on(save, () => {
    const svg = flake.exportSvg(wedge.color);
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    urls.add(url);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'papercut-snowflake.svg';
    link.click();
    stage.after(2000, () => {
      URL.revokeObjectURL(url);
      urls.delete(url);
    });
  });

  let cuts = 0;
  const ui: Ui = {
    cut() {
      cuts++;
    },
    reserve() {
      caption.style.bottom = `${bottom.offsetHeight}px`;
      return { top: top.offsetHeight, bottom: bottom.offsetHeight + caption.offsetHeight + 6 };
    },
    refresh() {
      const folded = flake.state === 'folded';
      const moving = flake.state === 'unfolding' || flake.state === 'folding';
      for (const [tool, b] of tools) b.setAttribute('aria-pressed', String(tool === cutter.tool));
      PAPERS.forEach((p, i) => swatchButtons[i]!.setAttribute('aria-pressed', String(p.hex === wedge.color)));
      undo.disabled = !folded || !wedge.canUndo;
      for (const b of tools.values()) b.disabled = !folded;
      unfold.disabled = moving;
      unfold.textContent = folded ? 'Unfold' : 'Refold';
      save.disabled = moving;
      top.classList.toggle('dim', !folded);
      caption.textContent = !folded
        ? 'Tap the snowflake to fold it again'
        : cuts === 0
          ? 'Drag around a piece of the folded paper to cut it away'
          : 'Keep cutting, then unfold';
      onMeasure?.();
    },
  };
  ui.refresh();
  return ui;
}
