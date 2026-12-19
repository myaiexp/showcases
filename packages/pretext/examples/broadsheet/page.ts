// The page's DOM: masthead, headline, byline, pooled body lines, rules and folio
import {
  layoutWithLines,
  measureNaturalWidth,
  prepareWithSegments,
  type PreparedTextWithSegments,
} from '@chenglou/pretext';
import {
  layoutNextRichInlineLineRange,
  materializeRichInlineLineRange,
  prepareRichInline,
  type RichInlineCursor,
} from '@chenglou/pretext/rich-inline';
import { SANS, SERIF } from '../../shared/fonts.ts';
import { fitHeadline, flowColumns, type FlowLine, type Obstacle } from './flow.ts';
import type { Bounds } from './figures.ts';
import { DROP_CAP, FOLIO, PAPER, STORY } from './story.ts';

/** Reuses elements for text that changes every frame; extras are hidden, so the DOM stays bounded. */
class Pool {
  private els: HTMLElement[] = [];
  private keys: string[] = [];
  private n = 0;
  private font = '';
  private lh = 0;
  private parent: HTMLElement;
  private cls: string;
  constructor(parent: HTMLElement, cls: string) {
    this.parent = parent;
    this.cls = cls;
  }
  setFont(font: string, lh: number): void {
    this.font = font;
    this.lh = lh;
    this.els.forEach((e) => {
      e.style.font = font;
      e.style.lineHeight = `${lh}px`;
    });
    this.keys.fill('');
  }
  begin(): void {
    this.n = 0;
  }
  put(x: number, y: number, text: string, spacing = 0, cls = ''): HTMLElement {
    let el = this.els[this.n];
    if (!el) {
      el = document.createElement('div');
      el.className = this.cls;
      el.style.font = this.font;
      el.style.lineHeight = `${this.lh}px`;
      this.parent.append(el);
      this.els.push(el);
      this.keys.push('');
    }
    const key = `${x.toFixed(1)}|${y.toFixed(1)}|${spacing.toFixed(3)}|${cls}|${text}`;
    if (this.keys[this.n] !== key) {
      this.keys[this.n] = key;
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      el.style.wordSpacing = spacing ? `${spacing.toFixed(3)}px` : '';
      el.className = cls ? `${this.cls} ${cls}` : this.cls;
      el.textContent = text;
    }
    el.hidden = false;
    this.n++;
    return el;
  }
  end(): void {
    for (let i = this.n; i < this.els.length; i++) this.els[i]!.hidden = true;
  }
}

export type Frame = {
  W: number;
  H: number;
  card: boolean;
  pad: number;
  cols: Array<{ x: number; w: number }>;
  top: number;
  bottom: number;
  lh: number;
  bodyPx: number;
  capW: number;
  bounds: Bounds;
};

const el = (parent: HTMLElement, tag: string, cls: string): HTMLElement => {
  const e = document.createElement(tag);
  e.className = cls;
  parent.append(e);
  return e;
};

export class Page {
  readonly figLayer: HTMLElement;
  private masthead: HTMLElement;
  private dateline: HTMLElement;
  private kicker: HTMLElement;
  private rule: HTMLElement;
  private cap: HTMLElement;
  private jump: HTMLElement;
  private folio: HTMLElement;
  private folioSet: HTMLElement;
  private folioHint: HTMLElement;
  private headlinePool: Pool;
  private bylinePool: Pool;
  private body: Pool;
  private colRules: HTMLElement[] = [];
  private memo = new Map<string, PreparedTextWithSegments[]>();
  private bodyFont = '';

  private root: HTMLElement;

  constructor(root: HTMLElement) {
    this.root = root;
    const text = el(root, 'div', 'bs-text');
    this.masthead = el(text, 'div', 'bs-masthead');
    this.dateline = el(text, 'div', 'bs-dateline');
    for (const part of PAPER.dateline) el(this.dateline, 'span', 'bs-dl').textContent = part;
    this.kicker = el(text, 'div', 'bs-kicker');
    this.kicker.textContent = PAPER.kicker;
    this.headlinePool = new Pool(text, 'bs-line bs-head');
    this.bylinePool = new Pool(text, 'bs-line bs-by');
    this.rule = el(text, 'div', 'bs-rule');
    this.cap = el(text, 'div', 'bs-dropcap');
    this.cap.textContent = DROP_CAP;
    this.body = new Pool(text, 'bs-line bs-body');
    this.jump = el(text, 'div', 'bs-jump');
    this.jump.textContent = 'Continued on A4 \u25B8';
    this.folio = el(root, 'div', 'bs-folio');
    this.folioSet = el(this.folio, 'span', 'bs-set');
    el(this.folio, 'span', 'bs-press').textContent = `${FOLIO.page} · ${FOLIO.note}`;
    this.folioHint = el(this.folio, 'span', 'bs-hint');
    this.folioHint.textContent = 'Drag the moon and the quotation';
    this.figLayer = el(root, 'div', 'bs-figs');
  }

  /** Paints everything above the body and returns the geometry the figures and the flow need. */
  frame(W: number, H: number, card: boolean): Frame {
    const pad = card ? 18 : W < 480 ? 14 : 28;
    const inner = W - 2 * pad;
    const bodyPx = card ? 13 : 15; // whole pixels: Firefox measures canvas text at a rounded size
    const lh = card ? 17 : 22;
    const gap = card ? 16 : 24;
    const minCol = card ? 150 : 200;
    const n = Math.max(1, Math.min(card ? 3 : 4, Math.floor((inner + gap) / (minCol + gap))));
    const colW = (inner - gap * (n - 1)) / n;
    const cols = Array.from({ length: n }, (_, i) => ({ x: pad + i * (colW + gap), w: colW }));
    this.root.classList.toggle('bs-card', card);
    this.root.classList.toggle('bs-narrow', W < 480);

    // Masthead and dateline.
    let y = pad - (card ? 4 : 0);
    const mast = fitHeadline(PAPER.name, (px) => `700 ${px}px ${SERIF}`, inner, 1, 16, card ? 32 : W < 480 ? 40 : 68);
    Object.assign(this.masthead.style, { transform: `translate(${pad}px, ${y}px)`, width: `${inner}px`, font: `700 ${mast.px}px ${SERIF}`, lineHeight: `${Math.round(mast.px * 1.05)}px` });
    this.masthead.textContent = PAPER.name;
    y += Math.round(mast.px * 1.05) + (card ? 4 : 8);
    Object.assign(this.dateline.style, { transform: `translate(${pad}px, ${y}px)`, width: `${inner}px` });
    y += (card ? 22 : 26) + 6;

    // Kicker, balanced headline, byline.
    const head = fitHeadline(PAPER.headline, (px) => `700 ${px}px ${SERIF}`, inner, card ? 2 : 3, card ? 15 : 22, card ? 23 : W < 480 ? 34 : 58);
    this.kicker.hidden = card;
    if (!card) {
      Object.assign(this.kicker.style, { transform: `translate(${pad}px, ${y}px)`, width: `${inner}px` });
      y += 20;
    }
    const hFont = `700 ${head.px}px ${SERIF}`;
    const hLh = Math.round(head.px * 1.08);
    const hp = prepareWithSegments(PAPER.headline, hFont);
    this.headlinePool.setFont(hFont, hLh);
    this.headlinePool.begin();
    const laid = layoutWithLines(hp, head.width, hLh);
    laid.lines.forEach((ln, i) => this.headlinePool.put(pad + (inner - ln.width) / 2, y + i * hLh, ln.text));
    this.headlinePool.end();
    y += laid.lines.length * hLh + (card ? 6 : 10);
    this.bylinePool.begin();
    if (!card) y = this.paintByline(pad, inner, y);
    this.bylinePool.end();
    Object.assign(this.rule.style, { transform: `translate(${pad}px, ${y}px)`, width: `${inner}px` });
    y += 10;

    // Body area and drop cap.
    const folioH = card ? 16 : 20;
    const bounds = { left: pad, top: y, right: W - pad, bottom: H - pad - folioH - 6 };
    const capPx = Math.round((2 * lh + 0.7 * bodyPx) / 0.7);
    const capFont = `700 ${capPx}px ${SERIF}`;
    const capW = Math.ceil(measureNaturalWidth(prepareWithSegments(DROP_CAP, capFont))) + 6;
    Object.assign(this.cap.style, { font: capFont, lineHeight: '1', transform: `translate(${pad}px, ${y + 2.5 * lh + 0.366 * bodyPx - 0.866 * capPx}px)` });
    this.root.style.setProperty('--bs-folio-h', `${folioH}px`);
    this.folioHint.hidden = card || W < 560;
    this.root.style.setProperty('--bs-pad', `${pad}px`);

    for (let i = 0; i < Math.max(n - 1, this.colRules.length); i++) {
      const r = (this.colRules[i] ??= el(this.root.firstElementChild as HTMLElement, 'div', 'bs-colrule'));
      r.hidden = i >= n - 1;
      if (i < n - 1) {
        Object.assign(r.style, { transform: `translate(${cols[i]!.x + colW + gap / 2}px, ${y}px)`, height: `${bounds.bottom - y}px` });
      }
    }
    return { W, H, card, pad, cols, top: y, bottom: bounds.bottom - lh, lh, bodyPx, capW, bounds };
  }

  private paintByline(pad: number, inner: number, y0: number): number {
    const sans = (w: number, px: number): string => `${w} ${px}px ${SANS}`;
    const b = PAPER.byline;
    const items = [
      { text: b.by, font: sans(400, 12) },
      { text: b.name, font: sans(600, 12) },
      { text: b.role, font: sans(400, 12) },
      // The chip's padding (8 + 8) and border (1 + 1); its text is set in capitals here, not by CSS, so
      // Pretext measures the glyphs that are painted.
      { text: b.chip, font: sans(600, 10), letterSpacing: 0.4, break: 'never' as const, extraWidth: 18 },
    ];
    const prepared = prepareRichInline(items);
    this.bylinePool.setFont(sans(400, 12), 18);
    let cursor: RichInlineCursor | undefined;
    let y = y0;
    for (let guard = 0; guard < 6; guard++) {
      const range = layoutNextRichInlineLineRange(prepared, inner, cursor);
      if (!range) break;
      const line = materializeRichInlineLineRange(prepared, range);
      let x = pad + (inner - line.width) / 2;
      for (const f of line.fragments) {
        x += f.gapBefore;
        const chip = f.itemIndex === 3;
        const node = this.bylinePool.put(x, y + (chip ? 0 : 1), f.text, 0, chip ? 'bs-chip' : f.itemIndex === 1 ? 'bs-name' : '');
        node.style.font = items[f.itemIndex]!.font;
        node.style.width = chip ? `${f.occupiedWidth}px` : '';
        x += f.occupiedWidth;
      }
      y += 18;
      cursor = line.end;
    }
    return y + 8;
  }

  private paragraphs(font: string): PreparedTextWithSegments[] {
    let list = this.memo.get(font);
    if (!list) {
      if (this.memo.size >= 8) this.memo.clear();
      list = STORY.map((p) => prepareWithSegments(p, font));
      this.memo.set(font, list);
    }
    return list;
  }

  /** Sets the story into the columns around `obstacles`, painting pooled lines. */
  flow(f: Frame, obstacles: Obstacle[]): { lines: number; overflow: boolean } {
    const font = `${f.bodyPx}px ${SERIF}`;
    if (font !== this.bodyFont) {
      this.bodyFont = font;
      this.body.setFont(font, f.lh);
    }
    const paras = this.paragraphs(font);
    const t0 = performance.now();
    const { lines, overflow } = flowColumns(paras, f.cols, f.top, f.bottom, f.lh, obstacles, {
      indent: f.card ? 10 : 16,
      dropCap: { w: f.capW, lines: 3 },
    });
    const ms = performance.now() - t0;
    this.paint(lines, f.bodyPx);
    this.jump.hidden = !overflow;
    const last = f.cols[f.cols.length - 1]!;
    Object.assign(this.jump.style, { transform: `translate(${last.x}px, ${f.bottom + 2}px)`, width: `${last.w}px` });
    this.folioSet.textContent = `Set ${lines.length} lines in ${ms.toFixed(1)} ms`;
    return { lines: lines.length, overflow };
  }

  private paint(lines: FlowLine[], bodyPx: number): void {
    this.body.begin();
    // Past about two-thirds of an em per gap a justified line reads as rivers: set it ragged.
    const maxGap = bodyPx * 0.65;
    for (const ln of lines) this.body.put(ln.x, ln.y, ln.text.replace(/\u00AD/g, ''), ln.justify > maxGap ? 0 : ln.justify);
    this.body.end();
  }
}
