// Pottery wheel: a studio bench with a profile editor, a lathe pot on a wheel, glazes and a kiln
import type { Mount } from '@/types.ts';
import { createShowcaseStage } from '../../shared/showcase-stage.ts';
import { createEditor } from './editor.ts';
import { GLAZES } from './glazes.ts';
import { FORMS, lerpRadii, mirrorPath, type Radii } from './profile.ts';
import { rasterSize, sceneCode } from './scene.ts';
import { createControls } from './ui.ts';
import './style.css';

const div = (cls: string, parent?: HTMLElement): HTMLDivElement => {
  const d = document.createElement('div');
  d.className = cls;
  parent?.append(d);
  return d;
};
const ease = (k: number): number => (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2);

const mount: Mount = (el, ctx) => {
  const stage = createShowcaseStage(el, ctx);
  const { root, preview } = stage;
  const state = { radii: [...FORMS[0]!.radii] as number[], glaze: GLAZES[0]!.id, fired: false, form: 0 };

  root.dataset.mode = preview ? 'card' : 'full';
  const potSize = { w: 1, h: 1 };
  const raster = (): { w: number; h: number } => rasterSize(potSize.w, potSize.h, (preview ? 70_000 : 200_000) * (state.fired ? 1.8 : 1));
  const code = (): string => sceneCode({ ...state, size: raster() });
  measure(stage.width, stage.height);
  const potEl = div('pw-pot', root);
  const panel = div('pw-panel', root);
  if (!preview) {
    div('pw-head', panel).innerHTML =
      '<b>The profile</b><span>Drag across the sheet to reshape the wall. Let go and the pot is thrown again.</span>';
  }
  const sheet = div('pw-sheet', panel);
  const glow = div('pw-glow', potEl);
  const doodle = stage.doodle(code(), { parent: potEl });
  const ghostSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  ghostSvg.setAttribute('class', 'pw-ghost');
  const ghostPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  ghostSvg.append(ghostPath);
  const tag = div('pw-tag', potEl);
  potEl.append(ghostSvg, glow);

  // One compile per frame at most, and only after a discrete input (release, chip, tap).
  let dirty = false;
  const compile = (): void => {
    dirty = true;
  };
  stage.frame(() => {
    if (!dirty) return;
    dirty = false;
    ghostSvg.classList.remove('on');
    stage.setCode(doodle, code());
  });

  let controls: ReturnType<typeof createControls> | undefined;
  const sync = (): void => {
    controls?.sync(state);
    const name = GLAZES.find((g) => g.id === state.glaze)?.name ?? '';
    tag.textContent = state.fired ? `${name}, fired to cone 6` : `${name}, raw glaze on the wheel`;
  };
  const showGhost = (radii: Radii): void => {
    const { w, h } = potSize;
    // Where the pot sits in the fitted camera: its height sets the scale, or the wheel's width when narrow.
    const u = Math.min(h * 0.338, w * 0.446);
    ghostPath.setAttribute('d', mirrorPath(radii, w / 2, h * 0.404, u));
    ghostSvg.classList.add('on');
  };

  const editor = createEditor(stage, sheet, state.radii, {
    interactive: !preview,
    onLive(r) {
      stopDemo();
      state.radii = r;
      state.fired = false;
      showGhost(r);
    },
    onCommit(r) {
      state.radii = r;
      state.form = -1;
      state.fired = false;
      sync();
      compile();
    },
  });

  const kiln = (): void => {
    glow.classList.add('hot');
    stage.after(70, () => glow.classList.remove('hot'));
  };
  const setFired = (f: boolean): void => {
    state.fired = f;
    if (f) kiln();
    sync();
    compile();
  };
  const setForm = (i: number, ms = 0): void => {
    state.form = i;
    state.fired = false;
    tween = { from: editor.get(), to: [...FORMS[i]!.radii], start: -1, ms };
    if (!ms) finishTween();
    sync();
  };

  let tween: { from: number[]; to: number[]; start: number; ms: number } | undefined;
  const finishTween = (): void => {
    if (!tween) return;
    state.radii = [...tween.to];
    editor.set(state.radii);
    tween = undefined;
  };
  stage.frame((now) => {
    if (!tween) return;
    tween.start = tween.start < 0 ? now : tween.start;
    const k = tween.ms ? Math.min(1, (now - tween.start) / tween.ms) : 1;
    if (k >= 1) return finishTween();
    state.radii = lerpRadii(tween.from, tween.to, ease(k));
    editor.set(state.radii);
  });

  let demo = true;
  function stopDemo(): void {
    if (!demo) return;
    demo = false;
    finishTween();
  }

  if (!preview) {
    controls = createControls(stage, panel, {
      form: (i) => {
        stopDemo();
        setForm(i);
        compile();
      },
      glaze: (id) => {
        stopDemo();
        state.glaze = id;
        sync();
        compile();
      },
      fire: () => {
        stopDemo();
        setFired(!state.fired);
      },
    });
    root.addEventListener('pointerdown', (e) => e.isTrusted && stopDemo(), { signal: stage.signal, capture: true });
    // A key edit must start from the finished tween, so the demo stops before the editor reads its radii.
    root.addEventListener('keydown', (e) => e.isTrusted && stopDemo(), { signal: stage.signal, capture: true });
    sync();
  }

  function measure(w: number, h: number): void {
    const wide = preview || w >= 720;
    const panelW = preview ? Math.max(118, Math.round(w * 0.36)) : Math.round(Math.min(420, Math.max(300, w * 0.32)));
    const potH = Math.round(h * 0.45);
    potSize.w = wide ? w - panelW : w;
    potSize.h = wide ? h : potH;
  }

  function layout(w: number, h: number): void {
    const wide = preview || w >= 720;
    root.dataset.layout = wide ? 'wide' : 'tall';
    root.dataset.short = String(!preview && h < 520);
    const panelW = preview ? Math.max(118, Math.round(w * 0.36)) : Math.round(Math.min(420, Math.max(300, w * 0.32)));
    const potH = Math.round(h * 0.45);
    root.style.setProperty('--panel', `${panelW}px`);
    root.style.setProperty('--poth', `${potH}px`);
    const before = JSON.stringify(raster());
    measure(w, h);
    if (JSON.stringify(raster()) !== before) compile();
    ghostSvg.setAttribute('viewBox', `0 0 ${potSize.w} ${potSize.h}`);
    editor.layout();
  }
  layout(stage.width, stage.height);
  sync();
  stage.onResize(layout);

  // The same script a reader performs: reshape, throw, glaze, fire, begin again.
  stage.play(async () => {
    for (let i = 1; demo; i++) {
      await stage.wait(2400);
      if (!demo) return;
      setForm(i % FORMS.length, 1300);
      state.glaze = GLAZES[(i + Math.floor(i / FORMS.length)) % GLAZES.length]!.id;
      await stage.wait(1400);
      if (!demo) return;
      compile();
      sync();
      await stage.wait(2200);
      if (!demo) return;
      setFired(true);
      await stage.wait(3600);
    }
  });
  return stage.dispose;
};

export default mount;
