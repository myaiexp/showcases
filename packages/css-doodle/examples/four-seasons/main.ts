// Four seasons: one tree grown from a depth grid, eased through spring, summer, autumn and winter
import { createShowcaseStage } from '../../shared/showcase-stage.ts';
import type { Mount } from '@/types.ts';
import {
  DEFAULT_EXTENT, LABEL, PALETTE, depthFor, extentOf, seasonOfMonth, dropsCode, dropsCount, groundCode, groundCount, nextSeason, treeBox, treeCode,
  type Extent, type Season,
} from './seasons.ts';
import { createControls, type Controls } from './ui.ts';
import './style.css';

const div = (cls: string, parent: HTMLElement): HTMLDivElement => {
  const d = document.createElement('div');
  d.className = cls;
  parent.append(d);
  return d;
};

const mount: Mount = (el, ctx) => {
  const stage = createShowcaseStage(el, ctx);
  const { root, preview } = stage;
  let season: Season = preview ? 'spring' : seasonOfMonth(new Date().getMonth());
  let wind = 1;
  let controls: Controls | undefined;

  const paint = (s: Season): void => {
    for (const [k, v] of Object.entries(PALETTE[s])) root.style.setProperty(k, v);
    if (!caption) return;
    caption.name.textContent = LABEL[s].name;
    caption.line.textContent = LABEL[s].line;
    controls?.setSeason(s);
  };

  root.style.setProperty('--t', '0s');
  // The palette is in place before any cell exists, so no cell starts from an unset variable.
  let caption: { name: HTMLElement; line: HTMLElement } | undefined;
  paint(season);
  div('fs-sky', root);
  div('fs-haze', root);
  div('fs-sun', root);
  div('fs-hill fs-hill-a', root);
  div('fs-hill fs-hill-b', root);
  const floor = div('fs-floor', root);
  const patch = div('fs-patch', root);
  const wrap = div('fs-tree fs-pending', root);
  stage.doodle(groundCode(groundCount(preview)), { parent: patch });
  const tree = stage.doodle(treeCode(depthFor(preview)), { parent: wrap, className: 'fs-doodle' });
  stage.doodle(dropsCode(dropsCount(preview)), { className: 'fs-drops' });
  div('fs-dots', root);
  const cap = div('fs-caption', root);
  caption = { name: document.createElement('h2'), line: document.createElement('p') };
  cap.append(caption.name, caption.line);
  wrap.style.setProperty('--wind', String(wind));

  let ext: Extent = DEFAULT_EXTENT;
  const layout = (w: number, h: number): void => {
    root.classList.toggle('fs-narrow', w < 480);
    const base = preview ? h * 0.15 : (controls?.bar.offsetHeight ?? 44) + 46;
    const box = treeBox(w, h, base, ext, preview ? 10 : 16);
    wrap.style.cssText = `left:${box.left}px;bottom:${box.bottom}px;width:${box.size}px;height:${box.size}px`;
    wrap.style.setProperty('--wind', String(wind));
    floor.style.height = `${base + 8}px`;
    patch.style.height = `${base + 30}px`;
    root.style.setProperty('--base', `${base}px`);
  };

  let growing: Animation | undefined;
  stage.onDispose(() => growing?.cancel());

  // Each grown tree reaches somewhere else: measure its branches and refit the square to the stage.
  // The tree stays hidden (fs-pending) until it is fitted, so it never visibly jumps. The sway is
  // switched off for the measurement and a margin covers the wind's reach.
  let measuring: (() => void) | undefined;
  const measure = (): void => {
    wrap.style.setProperty('--wind', '0');
    const cells = [...(tree.shadowRoot?.querySelectorAll('cell') ?? [])];
    ext = extentOf(cells.map((c) => c.getBoundingClientRect()), wrap.getBoundingClientRect(), 0.06 + wind * 0.012);
    layout(stage.width, stage.height);
    wrap.classList.remove('fs-pending');
    root.style.setProperty('--t', '1.5s');
    if (shown) {
      growing?.cancel();
      growing = wrap.animate(
        [
          { opacity: 0, transform: 'scale(.82)' },
          { opacity: 1, transform: 'scale(1)' },
        ],
        { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)' },
      );
      void growing.finished.then(() => (busy = false), () => (busy = false));
    } else busy = false;
    shown = true;
  };
  // Cells are created, then styled: a transition would run from the unstyled state. So the eased
  // duration (--t) stays 0 until the tree has rendered and been measured.
  tree.addEventListener(
    'render',
    () => {
      measuring?.();
      measuring = stage.after(120, measure);
    },
    { signal: stage.signal },
  );

  // Taps only mark the tree dirty; one frame callback regrows it, and taps are ignored while a
  // new tree is still growing.
  let shown = false;
  let busy = false;
  let dirty = false;
  const regrow = (): void => {
    if (busy) return;
    busy = true;
    dirty = true;
  };
  stage.frame(() => {
    if (!dirty) return;
    dirty = false;
    root.style.setProperty('--t', '0s');
    wrap.classList.add('fs-pending');
    stage.setCode(tree, treeCode(depthFor(preview)));
  });
  const setSeason = (s: Season): void => {
    season = s;
    paint(s);
  };

  if (!preview) {
    controls = createControls(
      root,
      season,
      wind,
      {
        season: setSeason,
        regrow,
        wind: (v) => {
          wind = v;
          wrap.style.setProperty('--wind', String(v));
        },
      },
      stage.signal,
    );
    root.addEventListener(
      'click',
      (e) => {
        if (!(e.target as Element).closest('.fs-bar')) regrow();
      },
      { signal: stage.signal },
    );
  } else {
    stage.every(4200, () => setSeason(nextSeason(season)));
  }
  paint(season);
  layout(stage.width, stage.height);
  stage.onResize(layout);

  return stage.dispose;
};

export default mount;
