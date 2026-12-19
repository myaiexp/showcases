// Chair studio: Motion drives a Three.js armchair configurator
import { scopeMotion } from 'motion';
import type { Mount } from '@/types.ts';
import { createLive } from '../../shared/live.ts';
import { threeStage } from '../../shared/three.ts';
import { buildChair } from './chair.ts';
import { HOME, PRODUCT, VIEWS, type ViewName } from './data.ts';
import { createExplode } from './explode.ts';
import { runPreview } from './preview.ts';
import { buildSpecs } from './specs.ts';
import { createSpin } from './spin.ts';
import { createSwatches } from './swatches.ts';
import { createViews } from './views.ts';
import './style.css';

const bar = (): string =>
  `<div class="cs-bar">
    <div class="cs-seg" role="group" aria-label="Camera view">${(Object.keys(VIEWS) as ViewName[]).map((k) => `<button type="button" data-view="${k}" aria-pressed="false">${VIEWS[k].label}</button>`).join('')}</div>
    <div class="cs-seg" role="group" aria-label="Turn">
      <button type="button" data-turn="-90" aria-label="Turn left">&#8630;</button>
      <button type="button" data-turn="90" aria-label="Turn right">&#8631;</button>
    </div>
    <button type="button" class="cs-explode" aria-pressed="false">Explode</button>
  </div>`;

const side = (): string =>
  `<aside class="cs-side">
    <header class="cs-head"><div><h2>${PRODUCT.name}</h2><p>${PRODUCT.kind}</p></div><output class="cs-price"></output></header>
    <div class="cs-sws"></div>
    <div class="cs-specs" tabindex="0" role="region" aria-label="Specifications"></div>
  </aside>`;

const mount: Mount = (el, { preview }) => {
  el.innerHTML = `
    <div class="cs${preview ? ' cs-card' : ''}" data-wide="false">
      <section class="cs-view">
        <div class="cs-stage" tabindex="${preview ? -1 : 0}" role="img" aria-label="${PRODUCT.name} armchair in 3D. Drag to turn it, arrow keys turn it too.">${preview ? '' : '<div class="cs-proxy"></div>'}</div>
        <div class="cs-calls"></div>
        <div class="cs-tag"><strong>${PRODUCT.name}</strong><span></span></div>
        ${preview ? '' : '<p class="cs-hint">Drag to turn</p>' + bar()}
      </section>
      ${preview ? '' : side()}
    </div>`;
  const q = <T extends HTMLElement>(sel: string): T => el.querySelector<T>(sel)!;
  const root = q('.cs');
  const host = q('.cs-stage');

  const live = createLive();
  const scope = scopeMotion(el);
  const ac = new AbortController();
  let disposed = false;

  // The look-at point lives in the views; the stage re-aims the camera at it each frame. This runs just before
  // each render, after Motion's writes, so the callouts project from the very camera that is about to draw.
  let place = (): void => undefined;
  const stage = threeStage(host, {
    preview,
    fov: 32,
    position: [...HOME.pos],
    beforeRender: () => {
      stage.target.set(views.look.x, views.look.y, views.look.z);
      stage.camera.lookAt(stage.target);
      stage.camera.updateMatrixWorld();
      stage.camera.updateProjectionMatrix();
      place();
    },
  });
  const chair = buildChair(stage.scene);
  const views = createViews(stage, live);
  const spin = createSpin(chair.spin, preview ? null : q('.cs-proxy'), live);
  const swatches = createSwatches(chair, live, preview ? null : q('.cs-price'), q('.cs-tag span'));
  const exp = createExplode(chair, preview ? null : q('.cs-calls'), views, live, (open) => {
    root.dataset.open = String(open);
    q('.cs-explode')?.setAttribute('aria-pressed', String(open));
  });
  place = () => exp.place(stage.camera);
  swatches.pick('fabric', 0);
  swatches.pick('finish', 0);

  const fit = (): void => {
    root.dataset.wide = String(el.clientWidth >= 760 && !preview);
    exp.measure();
    views.refit();
  };
  const ro = new ResizeObserver(fit);
  ro.observe(el);
  ro.observe(host);
  fit();

  if (preview) {
    live.onDispose(runPreview({ live, spin, swatches, explode: exp }));
  } else {
    const views$ = [...el.querySelectorAll<HTMLButtonElement>('[data-view]')];
    const mark = (name: ViewName | null): void => views$.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === name)));
    const opts = { signal: ac.signal };
    swatches.build(q('.cs-sws'), ac.signal);
    const specs = buildSpecs(q('.cs-specs'), views, ac.signal, () => mark(null));

    el.querySelector('.cs-bar')!.addEventListener('click', (e) => {
      const b = (e.target as Element).closest<HTMLElement>('button');
      if (!b) return;
      if (b.dataset.view) {
        views.go(b.dataset.view as ViewName);
        mark(b.dataset.view as ViewName);
      } else if (b.dataset.turn) spin.turnBy(Number(b.dataset.turn));
      else if (b === q('.cs-explode')) exp.toggle();
    }, opts);
    host.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        spin.turnBy(e.key === 'ArrowLeft' ? -30 : 30);
      }
    }, opts);
    // The first drag retires the hint.
    host.addEventListener('pointerdown', () => q('.cs-hint').setAttribute('hidden', ''), { ...opts, once: true });

    // Effects were bound above, so each gesture moves its own motion value. One scope holds every gesture.
    scope.run(() => {
      spin.gestures();
      swatches.gestures();
      specs.gestures();
    });
  }

  return () => {
    if (disposed) return;
    disposed = true;
    live.kill();
    scope.cancel();
    ro.disconnect();
    ac.abort();
    stage.dispose();
  };
};

export default mount;
