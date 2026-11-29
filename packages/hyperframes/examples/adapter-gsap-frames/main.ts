// GSAP frame adapter: createGSAPFrameAdapter turns a timeline into seekFrame(n), driven here in a custom host
// The package root pulls in node:path, so the helper is imported from its own file (see traps).
import { createGSAPFrameAdapter } from '../../../../node_modules/@hyperframes/core/dist/adapters/gsap.js';
import gsap from 'gsap';
import type { Mount } from '@/types.ts';
import { button, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const FPS = 30;

/** The host's own picture: a scene of shapes and a frame counter, all animated by one timeline. */
function buildScene(parent: HTMLElement): { timeline: gsap.core.Timeline; counter: HTMLElement } {
  const scene = document.createElement('div');
  scene.style.cssText = `position:absolute;inset:0;overflow:hidden;font-family:system-ui,sans-serif;
    background:radial-gradient(circle at 70% 20%,#3a2a8a,#0c0a24 70%);container-type:size`;
  const abs = 'position:absolute;left:50%;top:50%;';
  scene.innerHTML = `
    <div class="ring" style="${abs}width:62cqh;height:62cqh;margin:-31cqh;border-radius:50%;border:5cqh solid #ff5d8f"></div>
    <div class="tile" style="${abs}width:26cqh;height:26cqh;margin:-13cqh;border-radius:5cqh;background:#ffd23f"></div>
    <div class="dot" style="${abs}width:9cqh;height:9cqh;margin:-4.5cqh;border-radius:50%;background:#3df0c2"></div>
    <div class="dot" style="${abs}width:9cqh;height:9cqh;margin:-4.5cqh;border-radius:50%;background:#6aa8ff"></div>
    <div class="dot" style="${abs}width:9cqh;height:9cqh;margin:-4.5cqh;border-radius:50%;background:#ffffff"></div>
    <div class="title" style="position:absolute;left:6cqh;top:5cqh;font-size:12cqh;font-weight:800;color:#fff;letter-spacing:-0.3cqh">seekFrame(n)</div>
    <div class="count" style="position:absolute;right:6cqh;bottom:5cqh;font:700 11cqh ui-monospace,monospace;color:#ffd23f">frame 0</div>`;
  parent.append(scene);
  const q = (s: string) => scene.querySelector<HTMLElement>(s)!;
  const tl = gsap.timeline({ paused: true });
  tl.fromTo(q('.ring'), { scale: 0.2, rotation: 0 }, { scale: 1, rotation: 180, duration: 2, ease: 'power3.out' }, 0);
  tl.fromTo(q('.ring'), { scale: 1 }, { scale: 0.6, duration: 2, ease: 'sine.inOut', immediateRender: false }, 2);
  tl.fromTo(q('.tile'), { rotation: -90, scale: 0 }, { rotation: 0, scale: 1, duration: 1.2, ease: 'back.out(1.7)' }, 0.3);
  tl.to(q('.tile'), { rotation: 360, duration: 3, ease: 'power2.inOut' }, 1.5);
  scene.querySelectorAll<HTMLElement>('.dot').forEach((d, i) => {
    const a = (i / 3) * Math.PI * 2;
    tl.fromTo(d, { x: 0, y: 0 }, { x: `${Math.cos(a) * 28}cqh`, y: `${Math.sin(a) * 28}cqh`, duration: 1.4, ease: 'expo.out' }, 0.8 + i * 0.1);
    tl.to(d, { x: `${Math.cos(a + 3) * 28}cqh`, y: `${Math.sin(a + 3) * 28}cqh`, duration: 2, ease: 'sine.inOut' }, 2.4 + i * 0.1);
  });
  tl.fromTo(q('.title'), { opacity: 0, y: -30 }, { opacity: 1, y: 0, duration: 0.8 }, 0.2);
  // Fixed length: the adapter reports Math.ceil(duration * fps) frames.
  tl.set({}, {}, 4.5);
  return { timeline: tl, counter: q('.count') };
}

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  stage.screen.style.aspectRatio = '16 / 9';
  const { timeline, counter } = buildScene(stage.screen);

  const adapter = createGSAPFrameAdapter({ id: 'demo', fps: FPS, timeline });
  await adapter.init?.({ compositionId: 'demo', fps: FPS, width: 1920, height: 1080 });
  const total = adapter.getDurationFrames();

  const seek = async (frame: number): Promise<void> => {
    await adapter.seekFrame(frame);
    counter.textContent = `frame ${frame}`;
  };
  if (!ctx.preview) stage.say(`${total} frames at ${FPS} fps: getDurationFrames() = ${total}`);

  if (ctx.preview) {
    // The card steps through the frames in order, the way a renderer asks for them.
    let frame = 0;
    void seek(0);
    stage.every(1000 / FPS, () => {
      frame = (frame + 1) % total;
      void seek(frame);
    });
  } else {
    const scrub = slider(stage, 'frame', 0, total - 1, 1, 0, (v) => void seek(v));
    let seed = 7;
    // A renderer may ask for frames in any order: a seeded jump shows the same picture every time.
    button(stage, 'Jump to a random frame', () => {
      seed = (seed * 48271) % 2147483647;
      const frame = seed % total;
      if (scrub) scrub.value = String(frame);
      void seek(frame);
      stage.say(`seekFrame(${frame}) = ${(frame / FPS).toFixed(2)} s`);
    });
    button(stage, 'Play frames in order', () => {
      let n = 0;
      stage.every(1000 / FPS, () => {
        if (n >= total) return;
        const frame = n++;
        if (scrub) scrub.value = String(frame);
        void seek(frame);
      });
    });
    await seek(0);
  }
  return stage.dispose;
};

export default mount;
