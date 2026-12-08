// Balls drop through static circular pegs; where they land builds a binomial histogram
import { Application, collision, Ellipse, Rect, Renderable, type Renderer, timer } from 'melonjs';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

const SP = 22; // peg spacing
const ROWS = 9;
const CX = 240;
const TOP = 34;
const BIN_Y = TOP + ROWS * SP * 0.86 + 6; // where a ball counts as landed
// Hex colours: renderer.setColor does not parse the space-separated hsl() form.
const BALL_COLOURS = ['#ff6b8b', '#ffb36b', '#ffe66b', '#7bff9a', '#6bd9ff', '#b48bff'];

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#0f1420' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#0f1420');

  /** A peg: a static circle. The Ellipse is centred on (3, 3), the middle of the 6x6 frame. */
  class Peg extends Renderable {
    constructor(x: number, y: number) {
      super(x - 3, y - 3, 6, 6);
      this.anchorPoint.set(0, 0);
      this.bodyDef = { type: 'static', shapes: [new Ellipse(3, 3, 6, 6)], collisionType: collision.types.WORLD_SHAPE };
    }
    override draw(renderer: Renderer): void {
      renderer.setColor('#8fa3c7');
      renderer.fillEllipse(this.pos.x + 3, this.pos.y + 3, 3, 3);
    }
  }

  let bounce = 0.45;
  /** A ball: a dynamic circle with low gravity and some bounce off the pegs. */
  class Ball extends Renderable {
    colour = BALL_COLOURS[Math.floor(Math.random() * BALL_COLOURS.length)]!;
    constructor(x: number) {
      super(x - 4, TOP - 24, 8, 8);
      this.anchorPoint.set(0, 0);
      this.bodyDef = {
        type: 'dynamic',
        shapes: [new Ellipse(4, 4, 8, 8)],
        gravityScale: 0.22, // the built-in gravity is 0.98 px per step², a fast fall at this scale
        restitution: bounce,
        maxVelocity: { x: 2.5, y: 4 },
        collisionType: collision.types.ENEMY_OBJECT,
        collisionMask: collision.types.WORLD_SHAPE, // balls pass through each other
      };
    }
    override update(dt: number): boolean {
      super.update(dt);
      if (this.pos.y + 4 > BIN_Y) {
        const bin = Math.max(0, Math.min(counts.length - 1, Math.floor((this.pos.x + 4 - left) / SP)));
        counts[bin]!++;
        app.world.removeChild(this);
      }
      return true;
    }
    override draw(renderer: Renderer): void {
      renderer.setColor(this.colour);
      renderer.fillEllipse(this.pos.x + 4, this.pos.y + 4, 4, 4);
    }
  }

  // The triangle of pegs: row i holds i + 2 pegs, each row offset by half a spacing.
  for (let i = 0; i < ROWS; i++) {
    for (let j = 0; j < i + 2; j++) app.world.addChild(new Peg(CX + (j - (i + 1) / 2) * SP, TOP + i * SP * 0.86), 1);
  }
  // Two static walls under the last row keep balls from escaping sideways.
  const left = CX - ((ROWS + 1) / 2) * SP;
  const right = CX + ((ROWS + 1) / 2) * SP;
  class Wall extends Renderable {
    constructor(x: number) {
      super(x, TOP - 30, 4, BIN_Y - TOP + 30);
      this.anchorPoint.set(0, 0);
      this.bodyDef = { type: 'static', shapes: [new Rect(0, 0, 4, this.height)], collisionType: collision.types.WORLD_SHAPE };
    }
    override draw(renderer: Renderer): void {
      renderer.setColor('#2c3854');
      renderer.fillRect(this.pos.x, this.pos.y, 4, this.height);
    }
  }
  app.world.addChild(new Wall(left - SP / 2 - 4), 1);
  app.world.addChild(new Wall(right + SP / 2), 1);

  // The histogram of landings: one bar per gap between the last row's pegs.
  const counts: number[] = new Array(ROWS + 1).fill(0);
  class Histogram extends Renderable {
    constructor() {
      super(0, 0, 480, 270);
      this.anchorPoint.set(0, 0);
    }
    override draw(renderer: Renderer): void {
      const max = Math.max(8, ...counts);
      counts.forEach((n, i) => {
        const h = (n / max) * (262 - BIN_Y);
        renderer.setColor('#ffcf56');
        renderer.fillRect(left + i * SP + 2, 266 - h, SP - 4, h);
      });
    }
  }
  app.world.addChild(new Histogram(), 0);

  // Feed the board from the middle, a little jitter each time.
  let every = stage.preview ? 160 : 90;
  const drop = (): void => void app.world.addChild(new Ball(CX + (Math.random() - 0.5) * 4), 2);
  let id = timer.setInterval(drop, every);

  slider(stage.bar, 'drop every (ms)', [30, 400, 10], every, (v) => {
    every = v;
    timer.clearInterval(id);
    id = timer.setInterval(drop, every);
  });
  slider(stage.bar, 'restitution (new balls)', [0, 1, 0.05], bounce, (v) => (bounce = v));
  stage.caption(stage.preview ? 'static Ellipse pegs, dynamic balls' : 'Static Ellipse pegs, dynamic balls with restitution and a low gravityScale; balls pass through each other (collisionMask)');
});
