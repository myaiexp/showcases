// Building a link from standard components: an empty entity, then geometry, then a flat material
import { q } from '../../shared/dom.ts';
import { aframeExample } from '../../shared/frame.ts';
import { sway } from '../../shared/card.ts';
import { photos } from '../../shared/gallery.ts';
import { showStatus } from '../../shared/log.ts';
import { cycleValues } from '../../shared/steps.ts';

const STEPS = [
  '<a-entity class="link"></a-entity>   (renders nothing)',
  '<a-entity class="link" geometry="primitive: plane; height: 1; width: 1">',
  '<a-entity class="link" geometry="primitive: plane; height: 1; width: 1" material="shader: flat; src: #cubes-thumb">',
];

export default aframeExample(import.meta.url, {
  scene: () => {
    const p = photos();
    return `
    <a-scene>
      <a-assets>
        ${p.map((x) => `<img id="${x.id}-thumb" src="${x.thumb}">`).join('\n        ')}
      </a-assets>
      <a-sky color="#2a3548"></a-sky>
      <a-entity id="link" class="link" position="0 1.6 -3"></a-entity>
    </a-scene>`;
  },

  run(stage) {
    const link = q(stage, '#link');
    const apply = (step: string): void => {
      const i = STEPS.indexOf(step);
      if (i >= 1) link.setAttribute('geometry', 'primitive: plane; height: 1; width: 1');
      else link.removeAttribute('geometry');
      if (i >= 2) link.setAttribute('material', 'shader: flat; src: #cubes-thumb');
      else link.removeAttribute('material');
      showStatus(stage, STEPS.join('\n') + `\n\nshowing step ${i + 1}`, step);
    };
    apply(STEPS[0]!);
    if (stage.preview) sway(stage);
    cycleValues(stage, 'step', STEPS, apply, { ms: 1700 });
  },
});
