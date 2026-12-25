// rotation: degrees through the attribute, radians through object3D.rotation, children inherit
import { fmt } from '../../shared/format.ts';
import { q } from '../../shared/dom.ts';
import { aframeExample } from '../../shared/frame.ts';
import { showStatus } from '../../shared/log.ts';
import { runSteps, type Step } from '../../shared/steps.ts';
import type { Entity } from '../../shared/types.ts';

export default aframeExample(import.meta.url, {
  scene: `
    <a-scene background="color: #10151c">
      <a-entity id="parent" position="0 1.6 -3.5" rotation="0 45 0">
        <a-box id="child1" width="1.4" height="0.5" depth="0.5" color="#EF2D5E"></a-box>
        <a-box id="child2" position="0 1 0" rotation="15 45 30" width="1" height="0.3" depth="0.3" color="#4CC3D9"></a-box>
      </a-entity>
    </a-scene>`,
  run(stage) {
    const { THREE } = stage.AFRAME;
    const parent = q(stage, '#parent');
    const child = q(stage, '#child2');
    /** Degrees about y in the world, read in A-Frame's rotation order. */
    const worldYaw = (el: Entity): number => {
      const world = el.object3D.getWorldQuaternion(new THREE.Quaternion());
      return THREE.MathUtils.radToDeg(new THREE.Euler().setFromQuaternion(world, 'YXZ').y);
    };
    const show = (label: string): void => {
      const text = [
        label,
        `parent getAttribute('rotation') = ${fmt(parent.getAttribute('rotation'))} (degrees)   object3D.rotation.y = ${parent.object3D.rotation.y.toFixed(3)} rad`,
        `child2 local ${fmt(child.getAttribute('rotation'))}   world yaw = ${worldYaw(child).toFixed(0)}`,
      ].join('\n');
      showStatus(stage, text, label);
    };
    const steps: Step[] = [
      ['object3D.rotation.set(degToRad(15), degToRad(30), degToRad(90))', () => parent.object3D.rotation.set(THREE.MathUtils.degToRad(15), THREE.MathUtils.degToRad(30), THREE.MathUtils.degToRad(90)), 'rotation.set(degToRad…)'],
      ['object3D.rotation.x += Math.PI', () => void (parent.object3D.rotation.x += Math.PI), 'rotation.x += Math.PI'],
      ["setAttribute('rotation', {x: 15, y: 30, z: 90})", () => parent.setAttribute('rotation', { x: 15, y: 30, z: 90 }), 'setAttribute 15 30 90'],
      ["setAttribute('rotation', {x: 0, y: 45, z: 0})", () => parent.setAttribute('rotation', { x: 0, y: 45, z: 0 }), 'setAttribute 0 45 0'],
    ];
    runSteps(stage, steps, { ms: 1500, after: show });
    if (!stage.preview) show('press a button');
  },
});
