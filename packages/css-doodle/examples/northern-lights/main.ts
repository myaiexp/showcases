// Northern lights: a shader sky, two rows of spruces and a lake, steered by the pointer
import { createShowcaseStage } from '../../shared/showcase-stage.ts';
import type { Mount } from '@/types.ts';
import { createControls } from './ui.ts';
import { HORIZON, TREE_BAND, ghostPath, nextLevel, skyCode, spruceCode, spruceCount, type Level } from './sky.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createShowcaseStage(el, ctx);
  let level: Level = 'active';
  let seed = 1 + Math.floor(Math.random() * 9000);

  const sky = stage.doodle(skyCode(level), { z: 0, className: 'nl-sky' });
  const shore = document.createElement('div');
  shore.className = 'nl-trees';
  shore.style.bottom = `${HORIZON * 100}%`;
  shore.style.height = `${TREE_BAND * 100}%`;
  const mirror = document.createElement('div');
  mirror.className = 'nl-trees nl-mirror';
  mirror.style.top = `${(1 - HORIZON) * 100}%`;
  mirror.style.height = `${TREE_BAND * 100}%`;
  stage.root.append(shore, mirror);
  const trees = stage.doodle(spruceCode(seed, spruceCount(stage.width)), { parent: shore });
  const reflected = stage.doodle(spruceCode(seed, spruceCount(stage.width), true), { parent: mirror });

  const plantTrees = (): void => {
    seed = 1 + ((seed * 7919 + 13) % 9000);
    const n = spruceCount(stage.width);
    stage.setCode(trees, spruceCode(seed, n));
    stage.setCode(reflected, spruceCode(seed, n, true));
  };
  const setLevel = (l: Level): void => {
    level = l;
    stage.setCode(sky, skyCode(l));
    controls?.setLevel(l);
  };
  let controls: ReturnType<typeof createControls> | undefined;

  // Regrid the trees once per frame at most when the stage resizes.
  let lastCount = spruceCount(stage.width);
  stage.onResize((w) => {
    const n = spruceCount(w);
    if (n === lastCount) return;
    lastCount = n;
    stage.setCode(trees, spruceCode(seed, n));
    stage.setCode(reflected, spruceCode(seed, n, true));
  });

  stage.ghost(sky, ghostPath);

  if (stage.preview) {
    stage.every(7000, () => setLevel(nextLevel(level)));
    stage.every(5000, plantTrees);
  } else {
    controls = createControls(stage.root, level, { level: setLevel, replant: plantTrees }, stage.signal);
    // A tap (not a drag) on the tree band replants.
    let down: { x: number; y: number } | undefined;
    sky.addEventListener('pointerdown', (e) => (down = { x: e.clientX, y: e.clientY }), { signal: stage.signal });
    sky.addEventListener(
      'pointerup',
      (e) => {
        const r = sky.getBoundingClientRect();
        const fromBottom = 1 - (e.clientY - r.top) / r.height;
        const still = down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8;
        down = undefined;
        if (still && fromBottom > HORIZON && fromBottom < HORIZON + TREE_BAND) plantTrees();
      },
      { signal: stage.signal },
    );
  }

  return stage.dispose;
};

export default mount;
