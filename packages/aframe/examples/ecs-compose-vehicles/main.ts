// Composition over inheritance: a car, boat, motorcycle and airplane from a few reusable components
import { disposeObject3D } from '../../shared/dispose.ts';
import { q } from '../../shared/dom.ts';
import { aframeExample } from '../../shared/frame.ts';
import { board, createLog } from '../../shared/log.ts';
import { sway } from '../../shared/card.ts';
import { cycleValues } from '../../shared/steps.ts';

const KINDS: Record<string, { wheels?: string; wing?: string }> = {
  car: { wheels: 'count: 4' },
  motorcycle: { wheels: 'count: 2' },
  boat: {},
  airplane: { wing: 'span: 2.6' },
};

export default aframeExample(import.meta.url, {
  setup(AFRAME) {
    const { THREE } = AFRAME;
    // Each component knows nothing about the others.
    AFRAME.registerComponent<{ count: number }>('wheels', {
      schema: { count: { default: 4 } },
      update() {
        const g = new THREE.Group();
        const twoWheeled = this.data.count === 2;
        for (let i = 0; i < this.data.count; i++) {
          const w = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 16), new THREE.MeshStandardMaterial({ color: '#222' }));
          w.rotation.z = Math.PI / 2;
          // Two wheels run along the middle, one behind the other; four sit in left-right pairs.
          const x = twoWheeled ? 0 : i % 2 ? 0.55 : -0.55;
          const row = twoWheeled ? i : i >> 1;
          const z = (row - 0.5) * 1.3;
          w.position.set(x, -0.35, z);
          g.add(w);
        }
        disposeObject3D(this.el.getObject3D('wheels'));
        this.el.setObject3D('wheels', g);
      },
      remove() {
        disposeObject3D(this.el.getObject3D('wheels'));
        this.el.removeObject3D('wheels');
      },
    });
    AFRAME.registerComponent<{ span: number }>('wing', {
      schema: { span: { default: 2 } },
      update() {
        disposeObject3D(this.el.getObject3D('wing'));
        this.el.setObject3D('wing', new THREE.Mesh(new THREE.BoxGeometry(this.data.span, 0.06, 0.6), new THREE.MeshStandardMaterial({ color: '#e8e8e8' })));
      },
      remove() {
        disposeObject3D(this.el.getObject3D('wing'));
        this.el.removeObject3D('wing');
      },
    });
  },

  scene: `
    <a-scene background="color: #0d1420">
      <a-entity id="vehicle" geometry="primitive: box; width: 0.9; height: 0.5; depth: 1.8" material="color: #ef2d5e" position="0 0.9 -3.5"
                animation="property: rotation; to: 0 360 0; dur: 10000; easing: linear; loop: true"></a-entity>
      ${board('board', '0 3.6 -5', 7, 1.2, 70)}
      <a-plane rotation="-90 0 0" width="12" height="12" position="0 0 -3" color="#33414f"></a-plane>
    </a-scene>`,

  run(stage) {
    const log = createLog(stage, { board: '#board', caption: false });
    const el = q(stage, '#vehicle');
    const make = (kind: string): void => {
      const spec = KINDS[kind]!;
      for (const c of ['wheels', 'wing']) el.removeAttribute(c);
      if (spec.wheels) el.setAttribute('wheels', spec.wheels);
      if (spec.wing) el.setAttribute('wing', spec.wing);
      log.show(`${kind}: ${['geometry', 'material', ...Object.keys(spec)].join(' + ')}\ncomponents on the entity: ${Object.keys(el.components).filter((c) => ['geometry', 'material', 'wheels', 'wing'].includes(c)).join(', ')}`);
    };
    make('car');
    stage.caption('mix and match components');
    const kinds = Object.keys(KINDS);
    if (stage.preview) sway(stage);
    cycleValues(stage, 'vehicle', kinds, make, { ms: 1800 });
  },
});
