// Kaleidoscope: glass tumbles in a turning cell; Group mirrors multiply one wedge of it
import { CanvasSpace } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';
import { Chamber, MAX_PIECES } from './chamber.ts';
import { drawInset, drawView, layoutFor, MirrorCache, type Layout } from './draw.ts';
import { makeWedge } from './kaleido-model.ts';
import { createUi, MIRRORS, type Mirrors, type Ui } from './ui.ts';
import './style.css';

/** A kaleidoscope's cell is crowded: many small pieces so the heap reaches the middle. The card keeps fewer. */
const pieceCount = (card: boolean): number => (card ? 40 : MAX_PIECES);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { fill: true });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#050409', retina: true, resize: true }));
  const form = space.getForm();
  // Poured on the first layout, when the view's size is known: fewer pieces for a smaller view.
  let chamber: Chamber | null = null;
  const cache = new MirrorCache();

  let mirrors: Mirrors = 6;
  let wedge = makeWedge(mirrors);
  let L: Layout | null = null;
  let ui: Ui | null = null;

  /** When the wedge was last aimed (chamber age, ms): aiming rebuilds the cached cuts, so it runs at 30 Hz. */
  let aimedAt = -1e9;
  /** The wedge looks at the gravity side of the cell, where the glass lies, swaying a little so it is not static. */
  const aim = (age: number, phi: number, force = false): void => {
    if (!force && age - aimedAt < 33) return;
    aimedAt = age;
    const theta = Math.PI / mirrors;
    wedge = makeWedge(mirrors, Math.PI / 2 + phi + 0.45 * Math.sin(age / 2300) - theta / 2);
  };
  const setMirrors = (m: Mirrors): void => {
    mirrors = m;
    aim(chamber?.age ?? 0, chamber?.phi ?? 0, true);
    ui?.setMirrors(m);
  };
  const layout = (): void => {
    if (space.width < 2 || space.height < 2) return;
    L = layoutFor(space.width, space.height, !stage.preview);
    chamber ??= new Chamber(pieceCount(stage.preview), stage.preview);
    ui?.setShape(!L.tall);
  };

  // Dragging around the view's centre turns the tube by the angle swept. The angle is gathered
  // between events and applied once a frame, so a burst of events costs nothing extra.
  let lastAngle: number | null = null;
  let swept = 0;
  const angleAt = (x: number, y: number): number | null =>
    L && Math.hypot(x - L.cx, y - L.cy) > L.V * 0.08 ? Math.atan2(y - L.cy, x - L.cx) : null;

  space.add({
    start: layout,
    resize: layout,
    animate: (_time, ftime) => {
      if (!L || !chamber) return;
      const dt = Math.min(ftime, 50);
      if (chamber.held) {
        // a dragged tube turns with the hand: gravity swings the opposite way round the cell
        chamber.drag(-swept, dt);
        swept = 0;
      }
      chamber.step(dt);
      aim(chamber.age, chamber.phi);
      const fade = Math.min(1, chamber.age / 700);
      drawView(form, L, wedge, cache.get(chamber, wedge), fade * fade * (3 - 2 * fade));
      drawInset(form, L, wedge, chamber.all());
    },
    action: (type, x, y) => {
      if (!chamber) return;
      if (type === 'down') {
        lastAngle = angleAt(x, y);
        if (chamber) chamber.held = lastAngle !== null;
      } else if (type === 'drag' && chamber.held) {
        const a = angleAt(x, y);
        if (a === null) return;
        if (lastAngle !== null) {
          let d = a - lastAngle;
          if (d > Math.PI) d -= Math.PI * 2;
          else if (d < -Math.PI) d += Math.PI * 2;
          swept += d;
        }
        lastAngle = a;
      } else if (type === 'up' || type === 'drop' || type === 'out') {
        lastAngle = null;
        chamber.release();
      }
    },
  });
  space.bindMouse().bindTouch().play();

  const turn = (dir: -1 | 1): void => chamber?.flick(dir * 2.1);
  const next = (m: Mirrors): void => setMirrors(m);

  if (!stage.preview) {
    ui = createUi(stage, { mirrors: next, fresh: () => chamber?.fresh(), turn }, mirrors);
    layout();
  }

  // The card has no hand, so a script flicks the tube and changes the mirrors through the same
  // calls the buttons make; the full view starts the same way and a ghost finger drags now and then.
  const ghost = stage.preview ? null : createGhost(stage, space);
  stage.play(async () => {
    await stage.wait(stage.preview ? 2500 : 3500);
    let n = 0;
    while (!stage.disposed) {
      if (!ghost?.user) {
        n++;
        if (ghost && L && n % 2 === 1) {
          const { cx, cy, V } = L;
          const r = V * 0.62;
          const from = Math.random() * Math.PI * 2;
          const sweep = (Math.random() < 0.5 ? -1 : 1) * 1.3;
          const path = Array.from({ length: 9 }, (_, i): [number, number] => [cx + Math.cos(from + (sweep * i) / 8) * r, cy + Math.sin(from + (sweep * i) / 8) * r]);
          await ghost.drag(path, 900);
        } else {
          turn(n % 4 < 2 ? 1 : -1);
        }
        if (n % 3 === 0) setMirrors(MIRRORS[(MIRRORS.indexOf(mirrors) + 1) % MIRRORS.length]!);
      }
      await stage.wait(stage.preview ? 5200 : 7000);
    }
  });

  return stage.dispose;
};

export default mount;
