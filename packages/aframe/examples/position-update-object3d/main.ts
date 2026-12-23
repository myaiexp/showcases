// Four ways to move an entity, and getAttribute('position') returning the live Vector3
import { fmt } from '../../shared/format.ts';
import { q } from '../../shared/dom.ts';
import { button } from '../../shared/controls.ts';
import { aframeExample } from '../../shared/frame.ts';
import { showStatus } from '../../shared/log.ts';

export default aframeExample(import.meta.url, {
  scene: `
    <a-scene background="color: #10151c">
      <a-box id="box" position="0 1 -4" color="#FFC65D"></a-box>
      <a-plane rotation="-90 0 0" position="0 0 -4" width="14" height="10" color="#39475a"></a-plane>
    </a-scene>`,
  run(stage) {
    const el = q(stage, '#box');
    const p = el.object3D.position;
    const steps: [string, () => void][] = [
      ['object3D.position.set(-2, 2, -4)', () => p.set(-2, 2, -4)],
      ['object3D.position.x += 1', () => void (p.x += 1)],
      ['position.multiplyScalar(0.5)', () => void p.multiplyScalar(0.5)],
      ["setAttribute('position', {x: 1, y: 2, z: -5})", () => el.setAttribute('position', { x: 1, y: 2, z: -5 })],
    ];
    const show = (label: string): void => {
      const live = el.getAttribute('position');
      const text = `${label}\ngetAttribute('position') = ${fmt(live)}   same object as object3D.position: ${live === el.object3D.position}`;
      showStatus(stage, text, label);
    };
    const runStep = (i: number): void => {
      const [label, apply] = steps[i % steps.length]!;
      apply();
      show(label);
    };
    if (stage.bar) {
      for (const [i, [label]] of steps.entries()) button(stage.bar, label, () => runStep(i));
    }
    if (stage.preview) stage.every(1200, (i) => runStep(i - 1));
    else show('press a button');
  },
});
