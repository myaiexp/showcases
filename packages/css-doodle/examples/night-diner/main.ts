// Night diner: a neon sign on a brick wall at night; tap a tube to switch it, or run the power-up
import type { Mount } from '@/types.ts';
import { createShowcaseStage } from '../../shared/showcase-stage.ts';
import type { CSSDoodle } from '../../shared/types.ts';
import { GRPS, GROUP_DEFS, type Grp } from './glyphs.ts';
import { allLit, layoutFor, powerNext, STUTTER, type Layout, type Lit } from './layout.ts';
import { signCode } from './sign.ts';
import { createControls, type Controls } from './ui.ts';
import { wallCode, washCode } from './wall.ts';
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
  root.dataset.mode = preview ? 'card' : 'full';
  let lay: Layout = layoutFor(stage.width, stage.height, preview);
  const lit: Lit = allLit(true);
  let boot = true;
  const seed = { seed: 'lola-1957' };

  const wall = stage.doodle(wallCode(lay), { z: 0, attrs: { seed: 'lola-brick' }, className: 'nd-wall' });
  const wash = stage.doodle(washCode(lay), { z: 1, attrs: { seed: 'lola-wash' }, className: 'nd-wash' });
  const pave = div('nd-pave', root);
  div('nd-kerb', pave);
  const mirror = stage.doodle(signCode(lay, lit, { boot, reflect: true }), { parent: pave, attrs: seed, className: 'nd-mirror' });
  const sign = stage.doodle(signCode(lay, lit, { boot, reflect: false }), { z: 4, attrs: seed, className: 'nd-sign' });
  div('nd-vignette', root);

  let controls: Controls | undefined;
  const cells = (d: CSSDoodle): HTMLElement[] => [...(d.shadowRoot?.querySelectorAll<HTMLElement>('grid > cell') ?? [])];
  const paintWash = (g: Grp, on: boolean): void => {
    const cell = cells(wash)[GRPS.indexOf(g)];
    if (cell) cell.style.opacity = on ? '1' : '0';
  };
  const paintTube = (g: Grp, on: boolean): void => {
    for (const d of [sign, mirror]) d.shadowRoot?.querySelector(`.gp-${g}`)?.classList.toggle('off', !on);
  };
  const paintTubes = (): void => GRPS.forEach((g) => paintTube(g, lit[g]));
  const paintWashes = (): void => GRPS.forEach((g) => paintWash(g, lit[g]));

  // Timers per group (boot washes, ignition stutter), so a toggle of that group can cancel them.
  const pending = new Map<Grp, (() => void)[]>();
  const clearGroup = (g: Grp): void => {
    for (const cancel of pending.get(g) ?? []) cancel();
    pending.delete(g);
  };
  const later = (g: Grp, ms: number, fn: () => void): void => {
    const list = pending.get(g) ?? [];
    pending.set(g, list);
    const cancel = stage.after(ms, () => {
      const i = list.indexOf(cancel);
      if (i >= 0) list.splice(i, 1);
      if (!list.length && pending.get(g) === list) pending.delete(g);
      fn();
    });
    list.push(cancel);
  };

  /** Rewrites the sign and its reflection; one compile per frame at most. */
  const render = (withBoot: boolean): void => {
    boot = withBoot;
    stage.setCode(sign, signCode(lay, lit, { boot, reflect: false }));
    stage.setCode(mirror, signCode(lay, lit, { boot, reflect: true }));
    // A boot brings the washes up group by group on its own timers; any other render restores them.
    stage.after(0, () => (paintTubes(), withBoot || paintWashes()));
  };

  function switchTo(next: Lit, withBoot: boolean): void {
    GRPS.forEach(clearGroup);
    Object.assign(lit, next);
    controls?.sync(lit);
    if (withBoot) {
      GRPS.forEach((g) => paintWash(g, false));
      render(true);
      for (const g of GRPS) later(g, GROUP_DEFS[g].wash, () => paintWash(g, true));
    } else {
      GRPS.forEach((g) => (paintTube(g, lit[g]), paintWash(g, lit[g])));
    }
  }

  /** One group on or off; switching on stutters like a cold tube catching. */
  function toggle(g: Grp): void {
    const on = !lit[g];
    clearGroup(g);
    lit[g] = on;
    controls?.sync(lit);
    if (!on) return paintTube(g, false), paintWash(g, false);
    let t = 0;
    for (const [state, wait] of STUTTER) {
      t += wait;
      later(g, t, () => (paintTube(g, state), paintWash(g, state)));
    }
  }
  const power = (): void => switchTo(powerNext(lit).lit, powerNext(lit).boot);

  sign.addEventListener(
    'click',
    (e) => {
      if (preview) return;
      for (const node of e.composedPath()) {
        const cls = node instanceof SVGElement ? node.classList : undefined;
        const g = cls && GRPS.find((x) => cls.contains(`hit-${x}`));
        if (g) return toggle(g);
      }
    },
    { signal: stage.signal },
  );

  if (!preview) {
    controls = createControls(stage, root, { power, toggle });
    controls.sync(lit);
    root.addEventListener(
      'keydown',
      (e) => {
        if (e.ctrlKey || e.altKey || e.metaKey) return;
        if (e.target instanceof HTMLButtonElement && e.key === ' ') return;
        const n = Number(e.key);
        if (e.key === ' ') (e.preventDefault(), power());
        else if (n >= 1 && n <= GRPS.length) toggle(GRPS[n - 1]!);
      },
      { signal: stage.signal },
    );
  }

  // Resizes rewrite the doodles once the edge stops moving; the tubes keep the lit state they have.
  let cancelResize: (() => void) | undefined;
  const narrow = (w: number): void => {
    root.dataset.narrow = String(w < 480);
  };
  narrow(stage.width);
  stage.onResize((w, h) => {
    narrow(w);
    cancelResize?.();
    cancelResize = stage.after(160, () => {
      lay = layoutFor(w, h, preview);
      stage.setCode(wall, wallCode(lay));
      stage.setCode(wash, washCode(lay));
      render(false);
    });
  });
  stage.after(60, paintTubes);
  GRPS.forEach((g) => paintWash(g, false));
  for (const g of GRPS) later(g, GROUP_DEFS[g].wash, () => paintWash(g, true));

  if (preview) {
    // The card's script: stand lit a while, one tube dies and catches, the power drops, the sign starts up again.
    stage.play(async () => {
      for (;;) {
        await stage.wait(6500);
        toggle('script');
        await stage.wait(1800);
        toggle('script');
        await stage.wait(2200);
        power();
        await stage.wait(2400);
        power();
      }
    });
  }
  return stage.dispose;
};

export default mount;
