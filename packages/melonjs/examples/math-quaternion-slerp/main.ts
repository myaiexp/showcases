// q.rotate(angle, axis) adds to the turn; slerp blends two orientations along the shortest arc
import { Application, Quaternion, Renderable, Tween, Vector3d, type Renderer } from 'melonjs';
import { melonExample } from '../../shared/frame.ts';

const CORNERS: [number, number, number][] = [
  [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
  [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
];
const EDGES: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');

  // Two orientations, each built from identity so nothing accumulates.
  const qa = new Quaternion().identity().rotate(Math.PI / 6, new Vector3d(1, 0, 0));
  const qb = new Quaternion().identity().rotate(Math.PI * 0.9, new Vector3d(0, 1, 0)).rotate(Math.PI / 3, new Vector3d(1, 1, 0));
  const blend = { t: 0 };

  class Cube extends Renderable {
    constructor() {
      super(0, 0, 1, 1);
      this.anchorPoint.set(0, 0);
      this.alwaysUpdate = true;
    }
    override update(): boolean {
      return true;
    }
    override draw(renderer: Renderer): void {
      renderer.lineWidth = 2; // a 1px line vanishes when the view is scaled down
      const q = new Quaternion().copy(qa).slerp(qb, blend.t);
      const pts = CORNERS.map(([x, y, z]) => {
        const v = new Vector3d(x, y, z);
        q.apply(v); // turns v in place and returns it
        return { x: 240 + v.x * 60 + v.z * 10, y: 125 + v.y * 60 + v.z * 10 };
      });
      renderer.setColor('#4cc3ff');
      for (const [i, j] of EDGES) {
        const p = pts[i];
        const r = pts[j];
        if (p && r) renderer.strokeLine(p.x, p.y, r.x, r.y);
      }
    }
  }
  app.world.addChild(new Cube(), 1);
  new Tween(blend).to({ t: 1 }, { duration: 2400, yoyo: true, repeat: Infinity, repeatDelay: 400 }).easing(Tween.Easing.Sinusoidal.InOut).start();
  stage.caption('Quaternion.slerp from one orientation to the other and back');
});
