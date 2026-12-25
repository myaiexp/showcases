// The guide's box: out of view below the camera at the origin, then rotated, scaled and moved in front
import { q } from '../../shared/dom.ts';
import { aframeExample } from '../../shared/frame.ts';
import { sway } from '../../shared/card.ts';
import { showStatus } from '../../shared/log.ts';
import { cycleValues } from '../../shared/steps.ts';

const STEPS: Record<string, Record<string, string>> = {
  '<a-box color="red"> at the origin: below the camera, out of view': { position: '0 0 0', rotation: '0 0 0', scale: '1 1 1' },
  'rotation="0 45 45" scale="2 2 2" (still at the origin)': { position: '0 0 0', rotation: '0 45 45', scale: '2 2 2' },
  'position="0 2 -5": five metres in front, two up': { position: '0 2 -5', rotation: '0 45 45', scale: '2 2 2' },
};

export default aframeExample(import.meta.url, {
  scene: `
    <a-scene>
      <a-box id="box" color="red"></a-box>
      <a-sky color="#222"></a-sky>
    </a-scene>`,

  run(stage) {
    const box = q(stage, '#box');
    const labels = Object.keys(STEPS);
    const apply = (label: string): void => {
      for (const [k, v] of Object.entries(STEPS[label]!)) box.setAttribute(k, v);
      showStatus(stage, label);
    };
    apply(labels[0]!);
    if (stage.preview) sway(stage);
    cycleValues(stage, 'step', labels, apply, { ms: 1800 });
  },
});
