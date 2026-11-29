// Scripted pointer for cards: drives vgplot's interactors, shown as a dot
//
// Cards have pointer-events: none, so a card moves brushes and fires pointer events itself:
// - brushes (intervalX/Y/XY, region) move through the interactor's own d3 brush, `brush.move`,
//   which fires the same 'brush' and 'end' events a drag does;
// - nearest and toggle get PointerEvents dispatched on the plot's svg or the tapped element;
// - panZoom gets WheelEvents (d3-zoom's wheel handler reads clientX/Y, so nothing is page-wide).
// Positions are fractions of the plot frame: [0, 0] is the frame's top-left, [1, 1] bottom-right.

type Extent = [[number, number], [number, number]];
interface BrushLike {
  move: (g: unknown, extent: unknown) => void;
  extent(): () => Extent;
}
interface Interactor {
  /** 'x' or 'y' on a 1D interval brush. */
  channel?: string;
  brush?: BrushLike;
  g?: { filter(fn: (d: unknown, i: number) => boolean): { call(fn: unknown, v: unknown): void } };
}
interface PlotLike {
  interactors: Interactor[];
}

export interface Ghost {
  /** Waits until vgplot has drawn `plot` (its svg and interactors are in place). */
  drawn(plot: Element): Promise<SVGSVGElement | null>;
  /** Sets the plot's first brush: [a, b] fractions for 1D, [[x0, y0], [x1, y1]] for 2D, null to clear. */
  brush(plot: Element, at: [number, number] | Extent | null, which?: number): void;
  /** Moves the brush from one extent to another over `ms`, a frame at a time. */
  sweep(plot: Element, from: [number, number] | Extent, to: [number, number] | Extent, ms?: number, which?: number): Promise<void>;
  /** A pointermove at [fx, fy] over the plot (drives nearestX/Y and Plot tips). */
  hover(plot: Element, fx: number, fy: number): void;
  /** Glides the pointer from one point to another over `ms`. */
  glide(plot: Element, from: [number, number], to: [number, number], ms?: number): Promise<void>;
  /** A pointerleave on the plot: nearest selections clear. */
  leave(plot: Element): void;
  /** A pointerdown on `target` (a drawn mark element or a legend swatch), as a toggle click. */
  tap(target: Element, opts?: { shift?: boolean }): void;
  /** The elements a plot drew for its `mark`-th mark (0 = first), for tap(). */
  items(plot: Element, mark?: number): Element[];
  /** A wheel turn at [fx, fy]: negative deltaY zooms in (panZoom). */
  wheel(plot: Element, fx: number, fy: number, deltaY: number): void;
  /**
   * Sets the <select> or <input> under a Mosaic input and fires 'input'. A menu reads its
   * selectedIndex, so a number picks the n-th option and a string the option with that label.
   */
  pick(input: Element, value: string | number): void;
  dispose(): void;
}

const frame = (): Promise<void> => new Promise((r) => requestAnimationFrame(() => r()));

function plotOf(el: Element): PlotLike | null {
  const value = (el as Element & { value?: unknown }).value;
  return value && typeof value === 'object' && 'interactors' in value ? (value as PlotLike) : null;
}

/** The plot frame in client coordinates: the svg's box less the plot's margins. */
function frameRect(plot: Element): DOMRect | null {
  const svg = plot.querySelector('svg');
  if (!svg) return null;
  const r = svg.getBoundingClientRect();
  const p = (plot as Element & { value?: { margins(): Record<string, number>; getAttribute(n: string): number } })
    .value;
  if (!p?.margins) return r;
  const m = p.margins();
  const sx = r.width / (p.getAttribute('width') || r.width);
  const sy = r.height / (svg.viewBox.baseVal?.height || r.height);
  return new DOMRect(
    r.left + (m.left ?? 0) * sx,
    r.top + (m.top ?? 0) * sy,
    r.width - ((m.left ?? 0) + (m.right ?? 0)) * sx,
    r.height - ((m.top ?? 0) + (m.bottom ?? 0)) * sy,
  );
}

const is2D = (v: unknown): v is Extent => Array.isArray(v) && Array.isArray(v[0]);

export function createGhost(root: HTMLElement, isDisposed: () => boolean): Ghost {
  const dot = document.createElement('div');
  dot.className = 'mv-ghost';
  root.append(dot);

  const show = (x: number, y: number): void => {
    const r = root.getBoundingClientRect();
    const s = r.width / (root.offsetWidth || r.width) || 1;
    dot.style.transform = `translate(${(x - r.left) / s}px, ${(y - r.top) / s}px)`;
    dot.style.opacity = '1';
  };

  const at = (plot: Element, fx: number, fy: number): [number, number] | null => {
    const f = frameRect(plot);
    return f ? [f.left + fx * f.width, f.top + fy * f.height] : null;
  };

  function brushOf(plot: Element, which: number): Interactor | null {
    const p = plotOf(plot);
    const brushes = p?.interactors.filter((i) => i.brush && i.g) ?? [];
    return brushes[which] ?? null;
  }

  function toPixels(it: Interactor, v: [number, number] | Extent | null): unknown {
    if (v == null) return null;
    const [[x0, y0], [x1, y1]] = it.brush!.extent()();
    const X = (f: number): number => x0 + f * (x1 - x0);
    const Y = (f: number): number => y0 + f * (y1 - y0);
    if (is2D(v)) return [[X(v[0][0]), Y(v[0][1])], [X(v[1][0]), Y(v[1][1])]];
    // A 1D extent on an intervalY brush runs along y, top to bottom.
    return it.channel === 'y' ? v.map(Y) : v.map(X);
  }

  const ghost: Ghost = {
    async drawn(plot) {
      for (let i = 0; i < 600 && !isDisposed(); i++) {
        const svg = plot.querySelector('svg');
        if (svg && (plotOf(plot)?.interactors ?? []).every((x) => !x.brush || x.g)) return svg;
        await frame();
      }
      return null;
    },
    brush(plot, v, which = 0) {
      const it = brushOf(plot, which);
      if (!it?.brush || !it.g) return;
      it.g.filter((_d, i) => i === 0).call(it.brush.move, toPixels(it, v));
      const f = frameRect(plot);
      if (f && v) {
        const fx = is2D(v) ? v[1][0] : v[1];
        const fy = is2D(v) ? v[1][1] : 0.5;
        show(f.left + fx * f.width, f.top + fy * f.height);
      }
    },
    async sweep(plot, from, to, ms = 1400, which = 0) {
      const t0 = performance.now();
      const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
      while (!isDisposed()) {
        const t = Math.min(1, (performance.now() - t0) / ms);
        const e = t * t * (3 - 2 * t);
        const v =
          is2D(from) && is2D(to)
            ? ([
                [lerp(from[0][0], to[0][0], e), lerp(from[0][1], to[0][1], e)],
                [lerp(from[1][0], to[1][0], e), lerp(from[1][1], to[1][1], e)],
              ] as Extent)
            : ([lerp((from as number[])[0]!, (to as number[])[0]!, e), lerp((from as number[])[1]!, (to as number[])[1]!, e)] as [
                number,
                number,
              ]);
        ghost.brush(plot, v, which);
        if (t >= 1) return;
        await frame();
      }
    },
    hover(plot, fx, fy) {
      const svg = plot.querySelector('svg');
      const p = at(plot, fx, fy);
      if (!svg || !p) return;
      show(p[0], p[1]);
      svg.dispatchEvent(
        new PointerEvent('pointermove', { clientX: p[0], clientY: p[1], bubbles: true, pointerType: 'mouse' }),
      );
    },
    async glide(plot, from, to, ms = 1600) {
      const t0 = performance.now();
      while (!isDisposed()) {
        const t = Math.min(1, (performance.now() - t0) / ms);
        ghost.hover(plot, from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t);
        if (t >= 1) return;
        await frame();
      }
    },
    leave(plot) {
      plot.querySelector('svg')?.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
      dot.style.opacity = '0';
    },
    tap(target, opts = {}) {
      const r = target.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      show(x, y);
      target.dispatchEvent(
        new PointerEvent('pointerdown', { clientX: x, clientY: y, bubbles: true, shiftKey: !!opts.shift, pointerType: 'mouse' }),
      );
    },
    items(plot, mark = 0) {
      const groups = plot.querySelectorAll(`svg [data-index="${mark}"]`);
      return [...groups].flatMap((g) => [...g.children]);
    },
    wheel(plot, fx, fy, deltaY) {
      const p = at(plot, fx, fy);
      if (!p) return;
      show(p[0], p[1]);
      plot.dispatchEvent(new WheelEvent('wheel', { clientX: p[0], clientY: p[1], deltaY, bubbles: true, cancelable: true }));
    },
    pick(input, value) {
      const field = input.matches('select, input') ? input : input.querySelector('select, input');
      if (!(field instanceof HTMLSelectElement || field instanceof HTMLInputElement)) return;
      if (field instanceof HTMLSelectElement) {
        field.selectedIndex =
          typeof value === 'number' ? value : [...field.options].findIndex((o) => o.textContent === String(value));
      } else {
        field.value = String(value);
      }
      const r = field.getBoundingClientRect();
      show(r.left + r.width / 2, r.top + r.height / 2);
      field.dispatchEvent(new Event('input', { bubbles: true }));
    },
    dispose() {
      dot.remove();
    },
  };
  return ghost;
}
