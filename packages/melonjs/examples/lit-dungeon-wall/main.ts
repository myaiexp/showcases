// A dark stage, three moving Light2d torches and a normal-mapped wall that catches them
import { Application, Light2d, Renderable, Sprite, Stage, state } from 'melonjs';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';
import { paintWall } from './wall.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#000000' });
  await app.init();
  const { colour, normals } = await paintWall();

  // A normal map gives the sprite shape; shininess makes the brass glint as lights pass.
  const wall = new Sprite(0, 0, { image: colour, normalMap: normals, shininess: 48 });
  wall.anchorPoint.set(0, 0);

  const torches = [
    new Light2d(120, 120, 150, 150, '#ffb05a', 1.0),
    new Light2d(360, 150, 130, 130, '#6ab8ff', 0.9),
    new Light2d(240, 60, 110, 110, '#ff5ad2', 0.8),
  ];
  for (const t of torches) t.softness = 0.7; // a lit core, then a soft falloff into the dark

  /** Moves the torches on slow Lissajous paths; a renderable so it runs in the world's update. */
  class Wanderer extends Renderable {
    t = 0;
    constructor() {
      super(0, 0, 1, 1);
      this.alwaysUpdate = true;
    }
    override update(dt: number): boolean {
      this.t += dt / 1000;
      torches.forEach((light, i) => {
        const k = this.t * (0.35 + i * 0.12) + i * 2.1;
        light.pos.set(240 + 190 * Math.sin(k), 135 + 95 * Math.sin(k * 1.7 + i));
      });
      return true;
    }
  }

  class Crypt extends Stage {
    override onResetEvent(app: Application): void {
      // The darkness the lights cut through (alpha above 0, or the lighting pass skips).
      this.ambientLight.parseCSS('#05040a');
      // The floor of the normal-map shading: unlit relief is this colour, not pure black.
      this.ambientLightingColor.parseCSS('#1c1a26');
      app.world.addChild(wall, 1);
      torches.forEach((t, i) => app.world.addChild(t, 2 + i));
      app.world.addChild(new Wanderer(), 9);
    }
  }
  state.set(state.PLAY, new Crypt());
  state.change(state.PLAY);

  slider(stage.bar, 'shininess', [0, 128, 1], 48, (v) => (wall.shininess = v));
  slider(stage.bar, 'light height', [2, 80, 1], torches[0]!.lightHeight, (v) => torches.forEach((t) => (t.lightHeight = v)));
  slider(stage.bar, 'softness', [0, 1, 0.05], 0.7, (v) => torches.forEach((t) => (t.softness = v)));
  stage.caption(stage.preview ? 'Light2d over a normal-mapped Sprite' : 'Stage.ambientLight darkness, three Light2d torches, a Sprite with normalMap and shininess');
});
