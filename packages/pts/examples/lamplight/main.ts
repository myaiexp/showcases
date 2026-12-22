// Lamplight: three draggable lamps light a gallery plan; shadows, lit share and hung artworks follow
import { CanvasSpace, Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { createPainter, type Painter } from './draw.ts';
import { createGallery } from './gallery.ts';
import { LAYOUTS, type Rect } from './scene.ts';
import { createUi } from './ui.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { fill: true });
  const preview = stage.preview;
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0b0910', retina: true, resize: true }));
  const form = space.getForm();
  // The form's context exists only once the space has made its canvas (traps.md), so the painter is made in start.
  let painter: Painter | null = null;
  const g = createGallery(3, preview ? 8 : 24);

  // The plan sits under a title line and, in the full view, above the control strip.
  const room = (): Rect => {
    const side = preview ? 10 : 16;
    const top = preview ? 32 : 46;
    const bottom = preview ? 12 : 72;
    return { x: side, y: top, w: Math.max(60, space.width - 2 * side), h: Math.max(60, space.height - top - bottom) };
  };

  const ui = preview
    ? null
    : createUi(stage, {
        pick: (i) => {
          g.selected = i;
          g.auto = false;
        },
        next: () => g.setRoom(room(), (g.layout + 1) % LAYOUTS),
      });

  space.add({
    start: () => {
      painter = createPainter(form);
      g.setRoom(room(), 0);
    },
    resize: () => g.setRoom(room()),
    animate: (time, ftime) => {
      g.tick(time / 1000, Math.min(0.05, ftime / 1000), time);
      painter?.paint(g, preview, [space.width, space.height]);
      ui?.select(g.selected);
    },
  });

  if (!preview) {
    g.lamps.forEach((hd, i) => {
      hd.onDrag((target, pt) => {
        g.selected = i;
        g.moveLamp(i, (pt as Pt).x - target.state('offset').x, (pt as Pt).y - target.state('offset').y);
      });
    });
    space.track(g.lamps);
    space.bindMouse().bindTouch();

    const { signal } = stage;
    // The first touch or key ends the lamps' own drift; a tap on bare floor then brings the chosen lamp there.
    stage.root.addEventListener(
      'pointerdown',
      (e) => {
        g.auto = false;
        // Presses on the overlay controls, and second fingers, never move a lamp.
        if (!e.isPrimary || !space.element.contains(e.target as Node)) return;
        const r = space.element.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        const onLamp = g.lamps.some((hd) => Math.hypot(hd.group[0]!.x - x, hd.group[0]!.y - y) < 30);
        if (!onLamp) g.moveLamp(g.selected, x, y);
      },
      { signal, capture: true },
    );
    stage.root.addEventListener(
      'keydown',
      (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const n = Number(e.key);
        const step = e.shiftKey ? 30 : 10;
        const dir: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
        if (n >= 1 && n <= g.lamps.length) g.selected = n - 1;
        else if (dir[e.key]) {
          const p = g.lamps[g.selected]!.group[0]!;
          g.moveLamp(g.selected, p.x + dir[e.key]![0], p.y + dir[e.key]![1]);
        } else if (e.key.toLowerCase() === 'n') g.setRoom(room(), (g.layout + 1) % LAYOUTS);
        else return;
        g.auto = false;
        e.preventDefault();
      },
      { signal },
    );
  } else {
    // A card has no reader: it walks through the three rooms by itself.
    stage.every(16000, () => g.setRoom(room(), (g.layout + 1) % LAYOUTS));
  }

  space.play();
  return stage.dispose;
};

export default mount;
