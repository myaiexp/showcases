// Terrazzo: a polished slab of scattered stone chips under a pointer-driven sheen, poured anew with a squeegee wipe
import { createShowcaseStage } from '../../shared/showcase-stage.ts';
import type { CSSDoodle } from '../../shared/types.ts';
import type { Mount } from '@/types.ts';
import { MIXES, POUR_TOTAL, chipCode, ghostPath, inlayCode, nextOf, plan, pourState, sheenCode, slurryClip, type Mix } from './slab.ts';
import { createDock } from './ui.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createShowcaseStage(el, ctx);
  let mix: Mix = MIXES[0]!;
  let binder = mix.binder;
  let seed = 7;
  let slab = 1;
  let dirty = false;
  let poured = -1; // elapsed ms of a running pour, -1 when idle
  let reseeded = false;

  const dock = stage.preview
    ? null
    : createDock(
        stage.root,
        {
          mix: (m) => {
            mix = m;
            binder = m.binder;
            dock?.setMix(m);
            pour(true);
          },
          binder: (b) => {
            binder = b.hex;
            sync();
          },
          pour: () => pour(),
        },
        stage.signal,
      );
  const sync = (): void => {
    stage.root.style.setProperty('--tz-binder', binder);
    dock?.setMix(mix);
    dock?.setBinder(binder);
    dock?.setSlab(slab);
  };

  const codes = (): Record<string, string> => {
    const out: Record<string, string> = {};
    for (const p of plan(stage.width, stage.height, stage.preview)) out[p.id] = chipCode(mix, p, seed, stage.width, stage.height);
    out.inlay = inlayCode(mix, seed, stage.width, stage.height);
    return out;
  };
  const layers: Record<string, CSSDoodle> = {};
  const shown: Record<string, string> = {};
  const first = codes();
  for (const [i, id] of ['dust', 'medium', 'large', 'inlay'].entries()) {
    layers[id] = stage.doodle(first[id]!, { z: i + 1, className: `tz-${id}` });
    shown[id] = first[id]!;
  }
  // The sheen is the input layer: it reads the pointer, and nothing sits above it but the dock.
  const sheen = stage.doodle(sheenCode(), { z: 5, className: 'tz-sheen' });
  // Chips are turned and sized past their cells; do not let the host clip them to its own box.
  for (const d of Object.values(layers)) d.style.contain = 'none';

  const slurry = document.createElement('div');
  slurry.className = 'tz-slurry';
  const blade = document.createElement('div');
  blade.className = 'tz-blade';
  stage.root.append(slurry, blade);

  const render = (): void => {
    const next = codes();
    for (const id of Object.keys(next)) {
      if (next[id] === shown[id]) continue;
      shown[id] = next[id]!;
      stage.setCode(layers[id]!, next[id]!);
    }
  };

  // A pour already past its re-seed is restarted for a mix change, so the new stones land; otherwise it is left to finish.
  function pour(restart = false): void {
    if (poured >= 0 && !(restart && reseeded)) return;
    poured = 0;
    reseeded = false;
  }

  sync();
  dock?.resize(stage.width);
  let cancelResize = (): void => {};
  stage.onResize((w) => {
    dock?.resize(w);
    // A resize drag recompiles once, after it settles.
    cancelResize();
    cancelResize = stage.after(160, () => (dirty = true));
  });

  // One pass per frame: advance a pour, recompile at most once and only when the code changes.
  stage.frame((_t, dt) => {
    if (poured >= 0) {
      poured += dt * 1000;
      const s = pourState(poured);
      if (s.phase === 'idle') {
        poured = -1;
        slurry.style.clipPath = slurryClip(s);
        blade.style.opacity = '0';
      } else {
        if (s.phase !== 'cover' && !reseeded) {
          reseeded = true;
          seed += 1;
          slab += 1;
          sync();
          render();
        }
        slurry.style.clipPath = slurryClip(s);
        blade.style.opacity = s.phase === 'hold' ? '0' : '1';
        blade.style.transform = `translateX(${(s.edge * stage.width).toFixed(1)}px)`;
      }
      return;
    }
    if (dirty) {
      dirty = false;
      render();
    }
  });

  stage.ghost(sheen, ghostPath);

  if (stage.preview) {
    stage.every(POUR_TOTAL + 3600, () => {
      mix = nextOf(MIXES, mix);
      binder = mix.binder;
      pour();
    });
  }
  return stage.dispose;
};

export default mount;
