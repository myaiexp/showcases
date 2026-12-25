// @vitest-environment happy-dom
// The rotation example's readout on the real A-Frame: the world yaw it prints is where the child points
import { afterEach, expect, it } from 'vitest';
import { attributeText } from '../packages/aframe/shared/dom.ts';
import { cardStage, loadExample } from './aframe-card-stage.ts';
import { AFRAME, entityScene } from './aframe-entities.ts';

afterEach(() => {
  delete window.__aframeHost;
  document.body.replaceChildren();
});

it('prints the heading of the child, in the opening pose and after every step', async () => {
  const example = await loadExample('rotation-relative-and-update');
  // Plain entities with the example's rotations: a box needs the geometry system of a real scene.
  const parent = new DOMParser().parseFromString(example.scene as string, 'text/html').querySelector('#parent')!;
  const child = parent.querySelector('#child2')!;
  const { scene } = await entityScene(
    `<a-entity id="parent" rotation="${attributeText(parent, 'rotation')}"><a-entity id="child2" rotation="${attributeText(child, 'rotation')}"></a-entity></a-entity>`,
  );
  const bar = document.createElement('div');
  const out = document.createElement('pre');
  await example.run!({ ...cardStage(scene).stage, AFRAME, preview: false, bar, readout: () => out });

  const object = scene.querySelector('#child2')!.object3D;
  const expectHeading = (): number => {
    const printed = Number(/world yaw = (-?\d+)/.exec(out.textContent!)![1]);
    // Yaw turns the +z axis around y, so the direction +z ends up in gives it back.
    const z = object.getWorldDirection(new AFRAME.THREE.Vector3());
    const apart = AFRAME.THREE.MathUtils.euclideanModulo(printed - AFRAME.THREE.MathUtils.radToDeg(Math.atan2(z.x, z.z)) + 180, 360) - 180;
    expect(Math.abs(apart)).toBeLessThanOrEqual(0.51);
    return printed;
  };
  // 45 on the parent and 45 on the child add up, as rotation.md says.
  expect(expectHeading()).toBe(90);
  const buttons = [...bar.querySelectorAll('button')];
  expect(buttons).toHaveLength(4);
  for (const button of buttons) {
    button.click();
    expectHeading();
  }
});
