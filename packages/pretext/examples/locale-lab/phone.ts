// Locale Lab's phone mock: each label painted from a Fit in its font
import type { BadgeFrag, Fit } from './fit.ts';
import { BTN_PAD, CARD_PAD, SPECS, fontOf, type Lang, type Spec } from './spec.ts';

const SVG = 'http://www.w3.org/2000/svg';
const ICONS: Record<string, string> = {
  back: 'M15 5l-7 7 7 7',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  next: 'M9 5l7 7-7 7',
  tab1: 'M4 12l8-7 8 7v8H4z',
  tab2: 'M3 8h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z',
  tab3: 'M3 15l2 4h14l2-4zM12 4v8M12 6l5 4h-5',
  tab4: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6',
};

function icon(name: string, cls: string): SVGElement {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', `ll-ico ${cls}`);
  const path = document.createElementNS(SVG, 'path');
  path.setAttribute('d', ICONS[name]!);
  svg.append(path);
  return svg;
}

function div(cls: string, parent?: HTMLElement): HTMLDivElement {
  const d = document.createElement('div');
  d.className = cls;
  parent?.append(d);
  return d;
}

export class Phone {
  readonly frame = div('ll-phone');
  private readonly screen = div('ll-screen', this.frame);
  private readonly scroller = div('ll-scroll');
  private readonly els = new Map<string, HTMLElement>();
  private readonly lines = new Map<string, HTMLElement[]>();
  private readonly chips: HTMLElement[] = [];
  private anim: Animation | null = null;

  constructor(parent: HTMLElement) {
    const label = (id: string, host: HTMLElement, cls = ''): HTMLElement => {
      const d = div(`ll-t ${cls}`, host);
      d.dataset.id = id;
      this.els.set(id, d);
      return d;
    };
    const status = div('ll-status', this.screen);
    status.append(div('ll-notch'));
    const bar = div('ll-bar', this.screen);
    bar.append(icon('back', 'll-bar-i'));
    label('title', bar, 'll-title');
    bar.append(icon('more', 'll-bar-i'));
    this.screen.append(this.scroller);
    const card = div('ll-card', this.scroller);
    label('eyebrow', card, 'll-eyebrow');
    label('cardTitle', card, 'll-card-title');
    label('desc', card, 'll-desc');
    label('badges', card, 'll-badges');
    const btns = div('ll-btns', card);
    label('btn1', btns, 'll-btn ll-btn-main');
    const pair = div('ll-pair', btns);
    label('btn2', pair, 'll-btn');
    label('btn3', pair, 'll-btn');
    label('setHeading', this.scroller, 'll-set-head');
    for (let n = 1; n <= 4; n++) {
      const row = div('ll-row', this.scroller);
      const txt = div('ll-row-txt', row);
      label(`set${n}`, txt, 'll-set');
      label(`hint${n}`, txt, 'll-hint');
      row.append(icon('next', 'll-next'));
    }
    const tabs = div('ll-tabs', this.screen);
    for (let n = 1; n <= 4; n++) {
      const tab = div(`ll-tab${n === 1 ? ' on' : ''}`, tabs);
      tab.append(icon(`tab${n}`, 'll-tab-i'));
      label(`tab${n}`, tab, 'll-tab-t');
    }
    parent.append(this.frame);
  }

  /** Sizes every label's box for a screen `screen` px wide; the text inside comes from `render`. */
  setWidth(screen: number): void {
    this.screen.style.width = `${screen}px`;
    for (const spec of SPECS) {
      const el = this.els.get(spec.id)!;
      const btn = spec.id.startsWith('btn');
      const pad = btn ? BTN_PAD[spec.id === 'btn1' ? 0 : 1] : 0;
      el.style.width = `${spec.width(screen) + 2 * pad}px`;
      if (btn) el.style.padding = `0 ${pad}px`;
    }
    this.scroller.style.setProperty('--ll-card-pad', `${CARD_PAD}px`);
  }

  render(lang: Lang, fits: Record<string, Fit>): void {
    this.screen.lang = lang;
    for (const spec of SPECS) {
      const fit = fits[spec.id]!;
      if (fit.rows) this.paintBadges(this.els.get(spec.id)!, spec, fit.rows);
      else this.paintLines(spec, fit);
      this.els.get(spec.id)!.dataset.o = fit.outcome;
    }
  }

  private paintLines(spec: Spec, fit: Fit): void {
    const el = this.els.get(spec.id)!;
    let pool = this.lines.get(spec.id);
    if (!pool) this.lines.set(spec.id, (pool = []));
    const font = fontOf(spec, fit.px);
    while (pool.length < fit.lines.length) pool.push(div('ll-line', el));
    pool.forEach((line, i) => {
      line.hidden = i >= fit.lines.length;
      if (line.hidden) return;
      if (line.dataset.font !== font) {
        line.style.font = font;
        line.style.lineHeight = `${spec.lh}px`;
        line.style.height = `${spec.lh}px`;
        line.dataset.font = font;
      }
      if (line.textContent !== fit.lines[i]) line.textContent = fit.lines[i]!;
    });
  }

  private paintBadges(el: HTMLElement, spec: Spec, rows: BadgeFrag[][]): void {
    const gap = 6;
    el.style.height = `${rows.length * spec.lh + (rows.length - 1) * gap}px`;
    let n = 0;
    rows.forEach((row, r) => {
      for (const f of row) {
        if (f.text === '') continue;
        let chip = this.chips[n];
        if (!chip) {
          chip = div('ll-chip', el);
          chip.style.font = fontOf(spec);
          chip.style.height = `${spec.lh}px`;
          chip.style.lineHeight = `${spec.lh - 2}px`;
          this.chips.push(chip);
        }
        chip.hidden = false;
        chip.style.width = `${f.w}px`;
        chip.style.transform = `translate(${f.x}px, ${r * (spec.lh + gap)}px)`;
        if (chip.textContent !== f.text) chip.textContent = f.text;
        n++;
      }
    });
    for (let i = n; i < this.chips.length; i++) this.chips[i]!.hidden = true;
  }

  /** Scrolls the label into view when it lives in the scroller and flashes it. */
  flash(id: string): void {
    const el = this.els.get(id);
    if (!el) return;
    if (this.scroller.contains(el)) this.scroller.scrollTo({ top: Math.max(0, el.offsetTop - 70), behavior: 'smooth' });
    this.anim?.cancel();
    this.anim = el.animate(
      [
        { boxShadow: '0 0 0 3px #ffc43d, 0 0 18px 6px rgb(255 196 61 / 0.8)' },
        { boxShadow: '0 0 0 3px rgb(255 196 61 / 0), 0 0 18px 6px rgb(255 196 61 / 0)' },
      ],
      { duration: 1100, easing: 'ease-out' },
    );
    this.anim.finished.catch(() => {});
  }

  /** Preview only: puts the scroller at a fraction of its travel. */
  scrollTo(f: number): void {
    this.scroller.scrollTop = f * (this.scroller.scrollHeight - this.scroller.clientHeight);
  }

  destroy(): void {
    this.anim?.cancel();
    this.frame.remove();
  }
}
