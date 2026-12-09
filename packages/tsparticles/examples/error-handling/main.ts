// A bad option makes load() throw a coded error that the example catches
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const note = document.createElement('div');
  note.style.cssText =
    'position:absolute;inset:auto 0 28px 0;z-index:2;padding:0 12px;text-align:center;font:12px/1.4 ui-monospace,monospace;color:#fca5a5';
  stage.root.append(note);

  try {
    stage.own(
      await tsParticles.load({
        element: stage.root,
        options: {
          fullScreen: false,
          // peakNits must be a positive number: NaN is rejected while the options load.
          hdr: { enable: true, peakNits: Number.NaN },
          particles: { number: { value: 20 }, move: { enable: true } },
        },
      }),
    );
    note.textContent = 'No error: this build accepted the value.';
  } catch (err) {
    // Development builds carry the full message, production builds a TSP-xxxx code and a link.
    note.textContent = err instanceof Error ? err.message : String(err);
  }
  stage.say('try { await load(...) } catch (e) { ... }');
  return stage.dispose;
};

export default mount;
