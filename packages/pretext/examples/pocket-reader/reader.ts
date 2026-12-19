// The reading surface: three spreads painted from pooled line elements
import type { Page, PageLine } from "./types.ts";

export type Geom = {
  W: number;
  H: number;
  cols: 1 | 2;
  pageW: number;
  /** The text box inside a page: width, height (a whole number of lines), and where it sits. */
  textW: number;
  textH: number;
  x0: number;
  top: number;
  px: number;
  lh: number;
};

const div = (parent: HTMLElement, cls: string): HTMLDivElement => {
  const d = document.createElement("div");
  d.className = cls;
  parent.append(d);
  return d;
};

/** One page: a text box, a drop cap and as many pooled line elements as the tallest page needed. */
class PageView {
  readonly el: HTMLElement;
  private box: HTMLElement;
  private cap: HTMLElement;
  private pool: HTMLElement[] = [];
  private shown: Page | null | undefined;
  private shownGeom: Geom | null = null;

  constructor(parent: HTMLElement) {
    this.el = div(parent, "pr-page");
    this.box = div(this.el, "pr-text");
    this.cap = div(this.box, "pr-cap");
  }

  place(left: number, g: Geom, right: boolean): void {
    this.el.style.cssText = `left:${left}px;width:${g.pageW}px`;
    this.el.classList.toggle("pr-right", right);
    this.box.style.cssText = `left:${g.x0}px;top:${g.top}px;width:${g.textW}px;height:${g.textH}px`;
    this.shown = undefined;
  }

  show(page: Page | null, g: Geom): void {
    if (this.shown === page && this.shownGeom === g) return;
    this.shown = page;
    this.shownGeom = g;
    this.el.hidden = !page;
    const lines = page?.lines ?? [];
    lines.forEach((line, i) =>
      paintLine((this.pool[i] ??= div(this.box, "pr-ln")), line),
    );
    for (let i = lines.length; i < this.pool.length; i++)
      this.pool[i]!.hidden = true;
    const cap = page?.cap;
    this.cap.hidden = !cap;
    if (cap) {
      this.cap.textContent = cap.letter;
      this.cap.style.font = cap.font;
      this.cap.style.lineHeight = "1";
      this.cap.style.transform = `translate(${cap.x}px, ${cap.y}px)`;
    }
  }
}

/** Rebuilds a line's pieces. A gap is a space painted inside the face of the item that owns it, so
 * the line's word-spacing reaches it like every space inside a piece's text. */
function paintLine(el: HTMLElement, line: PageLine): void {
  el.hidden = false;
  el.className = `pr-ln pr-${line.kind}`;
  el.style.transform = `translate(${line.x}px, ${line.y}px)`;
  el.style.height = `${line.h}px`;
  el.style.lineHeight = `${line.h}px`;
  el.style.wordSpacing = line.justify ? `${line.justify}px` : "";
  const kids: HTMLElement[] = [];
  const piece = (text: string, font: string, ls: number): void => {
    const s = document.createElement("span");
    s.style.font = font;
    s.style.lineHeight = "1";
    if (ls) s.style.letterSpacing = `${ls}px`;
    s.textContent = text;
    kids.push(s);
  };
  for (const f of line.frags) {
    if (f.gap) piece(" ", f.gap.font, f.gap.ls);
    piece(f.text, f.face.font, f.face.ls);
  }
  el.replaceChildren(...kids);
}

/** Three spreads side by side (previous, current, next) inside a strip that the drag moves. */
export class Reader {
  readonly stage: HTMLElement;
  readonly strip: HTMLElement;
  private spreads: Array<{ el: HTMLElement; views: PageView[] }> = [];
  private geom: Geom | null = null;

  constructor(root: HTMLElement) {
    this.stage = div(root, "pr-stage");
    this.strip = div(this.stage, "pr-strip");
    for (let k = 0; k < 3; k++) {
      const el = div(this.strip, "pr-spread");
      this.spreads.push({ el, views: [new PageView(el), new PageView(el)] });
    }
  }

  configure(g: Geom): void {
    this.geom = g;
    this.spreads.forEach((s, k) => {
      s.el.style.cssText = `left:${(k - 1) * g.W}px;width:${g.W}px`;
      s.views.forEach((v, j) => {
        v.el.hidden = j >= g.cols;
        v.place(j * g.pageW, g, j === 1);
      });
    });
  }

  /** Paints the spread that starts at page `cur` and its neighbours. */
  render(pages: Page[], cur: number): void {
    const g = this.geom;
    if (!g) return;
    this.spreads.forEach((s, k) => {
      for (let j = 0; j < g.cols; j++)
        s.views[j]!.show(pages[cur + (k - 1) * g.cols + j] ?? null, g);
    });
  }
}
