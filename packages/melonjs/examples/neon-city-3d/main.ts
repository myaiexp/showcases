// Hundreds of lit boxes in one InstancedMesh, circled by a Camera3d through distance fog
import { Application, Camera3d, Color, InstancedMesh, Light3d, Matrix3d, Mesh, Renderable, Stage, state, Vector3d } from 'melonjs';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';
import { groundQuad, unitBox } from './geometry.ts';

const SKY = '#0a0718';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: SKY });
  await app.init();
  // Fog takes its colour from this, so the far blocks dissolve into the sky.
  app.renderer.backgroundColor.parseCSS(SKY);

  // A grid of glowing lines, painted once, repeated across the ground.
  const grid = document.createElement('canvas');
  grid.width = grid.height = 64;
  const g = grid.getContext('2d')!;
  g.fillStyle = '#120c26';
  g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#ff3fb4';
  g.fillRect(0, 0, 64, 2);
  g.fillRect(0, 0, 2, 64);

  const count = stage.preview ? 160 : 420;
  const view = { yaw: 0.5, pitch: -0.42, distance: 820, speed: 0.12 };

  class City extends Stage {
    readonly camera: Camera3d;
    constructor() {
      // Own the camera rather than casting app.viewport: it stays typed as a Camera3d.
      const camera = new Camera3d(0, 0, 480, 270, { fov: Math.PI / 3, near: 1, far: 3000 });
      super({ cameras: [camera] });
      this.camera = camera;
    }

    override onResetEvent(app: Application): void {
      const ground = new Mesh(0, 0, {
        ...groundQuad(2400, 60),
        texture: grid,
        textureRepeat: 'repeat',
        normalize: false, // keep the quad's own coordinates, in pixels
        scale: 1,
        width: 2400,
        height: 2400,
        cullBackFaces: false,
      });
      app.world.addChild(ground, 0);

      // One geometry, one draw: every building is an instance with its own transform and colour.
      const blocks = new InstancedMesh(0, 0, {
        ...unitBox(),
        normalize: false,
        scale: 1,
        width: 1400, // the set's extent, for culling; the geometry is the unit box
        height: 600,
        lit: true,
        instanceCount: count,
        instanceColors: true,
        instanceData: true, // read as emissive rgb by the lit shading
      });
      const at = new Matrix3d();
      const tint = new Color();
      const neon = [[1, 0.25, 0.7], [0.2, 0.8, 1], [0.6, 0.3, 1]] as const;
      for (let i = 0; i < count; i++) {
        const x = (Math.random() - 0.5) * 1300;
        const z = (Math.random() - 0.5) * 1300;
        const near = 1 - Math.min(1, Math.hypot(x, z) / 700); // taller towards the middle
        const h = 40 + Math.random() * 120 + near * 260;
        const w = 30 + Math.random() * 40;
        // Mesh geometry is read as Y-up and flipped into the Y-down world (rightHanded: false),
        // instance transforms included: so a building standing on the ground is centred at +h/2.
        at.identity().translate(x, h / 2, z).scale(w, h, w);
        blocks.setInstance(i, at);
        const v = 0.35 + Math.random() * 0.35;
        blocks.setInstanceColor(i, tint.setColor(v * 255, v * 230, v * 255));
        const glow = Math.random() < 0.18 ? neon[i % 3]! : [0, 0, 0];
        blocks.setInstanceData(i, glow[0]!, glow[1]!, glow[2]!);
      }
      app.world.addChild(blocks, 1);

      // Both halves of the lighting: a key light from above (positive y travels down) and a fill.
      app.world.addChild(new Light3d({ type: 'directional', direction: [-0.4, 0.8, 0.35], color: '#ffd9f2', intensity: 0.9 }));
      app.world.addChild(new Light3d({ type: 'ambient', intensity: 0.35, color: '#8a7dff' }));

      this.camera.setFog({ near: 500, far: 1700 });

      // Drives the orbit each frame; a renderable so it updates with the world.
      const camera = this.camera;
      const centre = new Vector3d(0, -60, 0);
      class Orbit extends Renderable {
        constructor() {
          super(0, 0, 1, 1);
          this.alwaysUpdate = true;
        }
        override update(dt: number): boolean {
          view.yaw += view.speed * (dt / 1000);
          camera.orbit(centre, view.yaw, view.pitch, view.distance);
          return true;
        }
      }
      app.world.addChild(new Orbit(), 2);
    }
  }

  state.set(state.PLAY, new City());
  state.change(state.PLAY);

  slider(stage.bar, 'pitch', [-1.3, -0.05, 0.01], view.pitch, (v) => (view.pitch = v));
  slider(stage.bar, 'distance', [300, 1500, 10], view.distance, (v) => (view.distance = v));
  slider(stage.bar, 'orbit speed', [0, 0.6, 0.01], view.speed, (v) => (view.speed = v));
  stage.caption(stage.preview ? 'InstancedMesh, orbit, fog' : `${count} buildings in one InstancedMesh (per-instance colour and emissive), Light3d key + ambient, Camera3d.orbit, setFog`);
});
