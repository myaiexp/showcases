// setObject3D, getObject3D and removeObject3D manage the three.js objects under an entity
import { disposeObject3D } from '../../shared/dispose.ts';
import { q } from '../../shared/dom.ts';
import { aframeExample } from '../../shared/frame.ts';
import { board, createLog } from '../../shared/log.ts';
import { sway } from '../../shared/card.ts';
import { runSteps } from '../../shared/steps.ts';

export default aframeExample(import.meta.url, {
  scene: `
    <a-scene background="color: #0d1420">
      <a-entity id="e" position="0 1.3 -3" animation="property: rotation; to: 0 360 0; dur: 6000; easing: linear; loop: true"></a-entity>
      ${board('board', '0 3.2 -4', 6, 1.6, 58)}
      <a-plane rotation="-90 0 0" width="12" height="12" position="0 0 -3" color="#33414f"></a-plane>
    </a-scene>`,

  run(stage) {
    const { THREE } = stage.AFRAME;
    const log = createLog(stage, { board: '#board', max: 5 });
    const el = q(stage, '#e');
    el.addEventListener('object3dset', (evt) => log(`object3dset, detail.type: ${evt.detail.type}`));
    el.addEventListener('object3dremove', (evt) => log(`object3dremove, detail.type: ${evt.detail.type}`));

    const keys = (): string => `object3DMap keys: [${Object.keys(el.object3DMap)}]`;
    const add = (): void => {
      disposeObject3D(el.getObject3D('mesh'));
      el.setObject3D('mesh', new THREE.Mesh(new THREE.TorusKnotGeometry(0.5, 0.15), new THREE.MeshStandardMaterial({ color: '#7be0c3' })));
      log(`${keys()}, getObject3D('mesh') is a ${el.getObject3D('mesh')?.type}`);
    };
    const remove = (): void => {
      disposeObject3D(el.getObject3D('mesh'));
      el.removeObject3D('mesh');
      log(`${keys()}, 'mesh' in map: ${'mesh' in el.object3DMap}, value: ${el.object3DMap.mesh}`);
    };

    add();
    if (stage.preview) sway(stage);
    runSteps(stage, [
      ["removeObject3D('mesh')", remove],
      ["setObject3D('mesh', new THREE.Mesh())", add],
    ], { ms: 1800 });
  },
});
