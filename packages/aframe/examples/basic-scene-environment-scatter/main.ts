// Dressing a scene with a component, here a scatter written from scratch in place of the environment component
import { seeded } from '@/random.ts';
import { disposeObject3D } from '../../shared/dispose.ts';
import { q } from '../../shared/dom.ts';
import { aframeExample } from '../../shared/frame.ts';
import { slider } from '../../shared/controls.ts';
import { sway } from '../../shared/card.ts';

export default aframeExample(import.meta.url, {
  setup(AFRAME) {
    const { THREE } = AFRAME;
    // The guide uses a community environment component. This stand-in does the one thing it shows:
    // one attribute fills the world with scenery, with a count and a seed.
    AFRAME.registerComponent<{ count: number; seed: number; radius: number }>('scatter', {
      schema: { count: { default: 100 }, seed: { default: 1 }, radius: { default: 22 } },
      update() {
        const rnd = seeded(this.data.seed);
        const forest = new THREE.Group();
        const trunkGeometry = new THREE.CylinderGeometry(0.12, 0.16, 1, 6);
        const crownGeometry = new THREE.ConeGeometry(0.7, 1.8, 7);
        const trunkMaterial = new THREE.MeshStandardMaterial({ color: '#6b4a2e' });
        const crownMaterial = new THREE.MeshStandardMaterial({ color: '#2f7a4a', flatShading: true });
        for (let i = 0; i < this.data.count; i++) {
          const angle = rnd() * Math.PI * 2;
          const distance = 4 + rnd() * this.data.radius;
          const scale = 0.7 + rnd() * 1.3;
          const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
          trunk.position.y = 0.5;
          const crown = new THREE.Mesh(crownGeometry, crownMaterial);
          crown.position.y = 1.9;
          const tree = new THREE.Group();
          tree.add(trunk, crown);
          tree.scale.setScalar(scale);
          tree.position.set(Math.cos(angle) * distance, 0, Math.sin(angle) * distance);
          forest.add(tree);
        }
        disposeObject3D(this.el.getObject3D('scatter'));
        this.el.setObject3D('scatter', forest);
      },
      remove() {
        disposeObject3D(this.el.getObject3D('scatter'));
        this.el.removeObject3D('scatter');
      },
    });
  },

  scene: `
    <a-scene>
      <a-box color="red" position="0 2 -5" rotation="0 45 45" scale="2 2 2"></a-box>
      <a-entity id="world" scatter="count: 150; seed: 5"></a-entity>
      <a-plane rotation="-90 0 0" width="60" height="60" color="#3f5a40"></a-plane>
      <a-sky color="#9ec3d6"></a-sky>
    </a-scene>`,

  run(stage) {
    const world = q(stage, '#world');
    stage.caption('<a-entity scatter="count: 150; seed: 5">: one attribute, a whole forest');
    if (stage.preview) {
      sway(stage, { yaw: 60, seconds: 14 });
    } else if (stage.bar) {
      slider(stage.bar, 'count', [0, 400, 10], 150, (v) => world.setAttribute('scatter', 'count', v));
      slider(stage.bar, 'seed', [1, 20, 1], 5, (v) => world.setAttribute('scatter', 'seed', v));
    }
  },
});
