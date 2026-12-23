// Nested scales multiply; object3D.scale is updated in place
import { fmt } from '../../shared/format.ts';
import { q } from '../../shared/dom.ts';
import { button } from '../../shared/controls.ts';
import { aframeExample } from '../../shared/frame.ts';
import { showStatus } from '../../shared/log.ts';

export default aframeExample(import.meta.url, {
  scene: `
    <a-scene background="color: #10151c">
      <a-entity id="outer" position="-1.5 0.3 -4" scale="2 2 2">
        <a-entity id="inner" scale="1.5 1.5 1.5" position="0 0.5 0">
          <a-box id="box" width="0.4" height="0.4" depth="0.4" color="#4CC3D9"></a-box>
        </a-entity>
      </a-entity>
      <a-box position="1.5 0.6 -4" width="0.4" height="0.4" depth="0.4" color="#cccccc" scale="3 3 3"></a-box>
      <a-text value="nested 2 x 1.5 = 3" position="-1.5 -0.2 -4" width="3" align="center" color="#cfd8e3"></a-text>
      <a-text value="scale 3" position="1.5 -0.2 -4" width="3" align="center" color="#cfd8e3"></a-text>
    </a-scene>`,
  run(stage) {
    const inner = q(stage, '#inner');
    const s = inner.object3D.scale;
    const show = (label: string): void => {
      const text = `${label}\ninner getAttribute('scale') = ${fmt(inner.getAttribute('scale'))}   box world scale = ${fmt(q(stage, '#box').object3D.getWorldScale(new stage.AFRAME.THREE.Vector3()))}`;
      showStatus(stage, text, label);
    };
    const steps: [string, () => void][] = [
      ['object3D.scale.set(1, 2, 3)', () => s.set(1, 2, 3)],
      ['object3D.scale.x += 1', () => void (s.x += 1)],
      ['object3D.scale.multiplyScalar(0.5)', () => void s.multiplyScalar(0.5)],
      ["setAttribute('scale', {x: 1.5, y: 1.5, z: 1.5})", () => inner.setAttribute('scale', { x: 1.5, y: 1.5, z: 1.5 })],
    ];
    const runStep = (i: number): void => {
      const [label, apply] = steps[i % steps.length]!;
      apply();
      show(label);
    };
    if (stage.bar) {
      for (const [i, [label]] of steps.entries()) button(stage.bar, label, () => runStep(i));
    }
    if (stage.preview) stage.every(1300, (i) => runStep(i - 1));
    else show('press a button');
  },
});
