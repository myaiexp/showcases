// Kinetic Title Sequence: a looping film opening with a transport
import { createScope } from 'animejs';
import type { Mount } from '@/types.ts';
import { buildSequence, type Sequence } from './sequence.ts';
import { SCENES, createStage, fit, queryRefs, resetStage } from './stage.ts';
import { createTransport, type Transport } from './transport.ts';
import './style.css';
import './transport.css';

const mount: Mount = (el, { preview }) => {
  const root = document.createElement('div');
  root.className = 'kts';
  root.tabIndex = preview ? -1 : 0;
  const stage = createStage();
  root.append(stage);
  el.append(root);
  const refs = queryRefs(stage);

  let seq!: Sequence;
  let transport: Transport | undefined;
  let scope: ReturnType<typeof createScope> | undefined;

  // (Re)build everything for the current size. splitText wraps text in fixed elements, so a
  // resize rebuilds the split and the timeline, then seeks back to where playback was.
  const build = (resume?: { time: number; paused: boolean }): void => {
    fit(stage);
    resetStage(refs);
    scope = createScope({ root });
    try {
      scope.add(() => {
        seq = buildSequence(refs, (tl) => transport?.sync(tl), true);
      });
    } catch (err) {
      scope.revert();
      scope = undefined;
      throw err;
    }
    if (resume) {
      seq.tl.seek(resume.time);
      if (resume.paused) seq.tl.pause();
    }
    if (transport) transport.sync(seq.tl);
  };

  const teardown = (): void => {
    seq?.revert();
    scope?.revert();
    scope = undefined;
  };

  if (!preview) {
    transport = createTransport(() => seq);
    root.append(transport.root);
  }
  build();

  // Jump to the next / previous scene start, wrapping round the loop.
  const jump = (dir: 1 | -1): void => {
    const t = seq.tl.iterationCurrentTime;
    const starts = SCENES.map((s) => seq.labels[s.label] ?? 0);
    const target = dir === 1
      ? (starts.find((s) => s > t + 1) ?? starts[0] ?? 0)
      : ([...starts].reverse().find((s) => s < t - 600) ?? starts[starts.length - 1] ?? 0);
    seq.tl.seek(target);
  };
  const toggle = (): void => {
    if (seq.tl.paused) seq.tl.play();
    else seq.tl.pause();
    transport?.sync(seq.tl);
  };

  const onKey = (e: KeyboardEvent): void => {
    const tag = (e.target as HTMLElement).tagName;
    if (tag === 'INPUT' || tag === 'BUTTON') return;
    if (e.key === ' ') toggle();
    else if (e.key === 'ArrowRight') jump(1);
    else if (e.key === 'ArrowLeft') jump(-1);
    else return;
    e.preventDefault();
  };
  const onStageClick = (): void => {
    root.focus({ preventScroll: true });
    jump(1);
  };

  if (!preview) {
    root.addEventListener('keydown', onKey);
    stage.addEventListener('click', onStageClick);
  }

  let lastW = stage.clientWidth;
  let lastH = stage.clientHeight;
  let timer = 0;
  const ro = new ResizeObserver(() => {
    if (stage.clientWidth === lastW && stage.clientHeight === lastH) return;
    lastW = stage.clientWidth;
    lastH = stage.clientHeight;
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      const resume = { time: seq.tl.iterationCurrentTime, paused: seq.tl.paused };
      teardown();
      try {
        build(resume);
      } catch (err) {
        console.error(err);
      }
    }, 120);
  });
  ro.observe(el);

  return () => {
    clearTimeout(timer);
    ro.disconnect();
    root.removeEventListener('keydown', onKey);
    stage.removeEventListener('click', onStageClick);
    transport?.dispose();
    teardown();
    root.remove();
  };
};

export default mount;
