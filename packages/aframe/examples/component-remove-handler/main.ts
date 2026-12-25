// remove runs on removeAttribute and when the entity is detached, to undo what the component added
import { disposeObject3D } from '../../shared/dispose.ts';
import { q } from '../../shared/dom.ts';
import { aframeExample } from '../../shared/frame.ts';
import { board, createLog } from '../../shared/log.ts';
import { sway } from '../../shared/card.ts';
import { runSteps } from '../../shared/steps.ts';

export default aframeExample(import.meta.url, {
  setup(AFRAME) {
    AFRAME.registerComponent('halo', {
      init() {
        const { THREE } = AFRAME;
        this.el.setObject3D('halo', new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.05, 8, 40), new THREE.MeshBasicMaterial({ color: '#ffc65d' })));
        this.el.sceneEl.emit('step', `halo added: object3DMap [${Object.keys(this.el.object3DMap)}]`);
      },
      remove() {
        // removeObject3D only detaches the torus: its geometry and material need dispose().
        disposeObject3D(this.el.getObject3D('halo'));
        this.el.removeObject3D('halo');
        this.el.sceneEl.emit('step', `remove(): object3DMap [${Object.keys(this.el.object3DMap)}]`);
      },
    });
  },

  scene: `
    <a-scene background="color: #0d1420">
      <a-sphere id="a" halo radius="0.5" color="#4CC3D9" position="-1.6 1.4 -3"></a-sphere>
      <a-sphere id="b" halo radius="0.5" color="#ef2d5e" position="1.6 1.4 -3"></a-sphere>
      ${board('board', '0 3.5 -4', 6.4, 1.4, 64)}
      <a-plane rotation="-90 0 0" width="12" height="12" position="0 0 -3" color="#33414f"></a-plane>
    </a-scene>`,

  run(stage) {
    const log = createLog(stage, { board: '#board', max: 4 });
    stage.scene.addEventListener('step', (evt) => log((evt as CustomEvent<string>).detail));
    const a = q(stage, '#a');
    const b = q(stage, '#b');
    const detach = (): void => {
      if (b.parentNode) stage.scene.removeChild(b);
    };
    const reattach = (): void => {
      if (!b.parentNode) stage.scene.appendChild(b);
    };
    // No report: the component's own handlers write the log.
    runSteps(
      stage,
      [
        ["removeAttribute('halo') on the blue sphere", () => a.removeAttribute('halo')],
        ["setAttribute('halo', '')", () => a.setAttribute('halo', '')],
        ['removeChild the red sphere', detach],
        ['appendChild it back', reattach],
      ],
      { ms: 1500 },
    );
    if (stage.preview) sway(stage);
  },
});
