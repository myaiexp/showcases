// container.export('json') returns the live options as text, shown in a panel
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: "Press Export to print the container's options as JSON." });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 30 : 50 },
      paint: { fill: { enable: true, color: { value: '#a78bfa' } } },
      move: { enable: true, speed: 2 },
    },
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  const panel = document.createElement('pre');
  panel.style.cssText =
    'max-width:760px;width:100%;max-height:150px;overflow:auto;font:11px/1.4 ui-monospace,monospace;color:var(--fg-2);margin:0';
  if (!stage.preview) stage.box.append(panel);
  const show = async (): Promise<void> => {
    const blob = await container.export('json');
    const text = blob ? await blob.text() : '';
    panel.textContent = text.split('\n').slice(0, 40).join('\n');
    stage.say(`export('json'): ${text.length} characters`);
  };
  stage.button('Export', () => void show());
  stage.demo(1000, () => void show());

  stage.say("await container.export('json')");
  return stage.dispose;
};

export default mount;
