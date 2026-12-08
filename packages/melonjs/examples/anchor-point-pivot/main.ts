// anchorPoint decides which point of the sprite sits on pos, and which one it turns about
import { Application, Renderable, Sprite, Text, timer, Tween, type Renderer } from 'melonjs';
import { heroSheet, HERO_FRAME } from '../../shared/art-hero.ts';
import { select } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

// The marker draws itself from this.pos, with its own anchor zeroed (see traps).
class Cross extends Renderable {
  constructor(x: number, y: number) {
    super(x, y, 24, 24);
    this.anchorPoint.set(0, 0);
  }
  override draw(renderer: Renderer): void {
    renderer.setColor('#ff3d6e');
    renderer.fillRect(this.pos.x - 12, this.pos.y - 1, 24, 2);
    renderer.fillRect(this.pos.x - 1, this.pos.y - 12, 2, 24);
  }
}

const ANCHORS = ['center', 'top-left', 'top', 'top-right', 'left', 'right', 'bottom-left', 'bottom', 'bottom-right'] as const;
type Anchor = (typeof ANCHORS)[number];

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  // The frame clears to the renderer's own colour; backgroundColor above only tints the letterbox.
  app.renderer.backgroundColor.parseCSS('#161c28');
  const sheet = heroSheet();

  let sprite: Sprite | null = null;
  const label = new Text(240, 40, { font: 'Arial', size: 24, fillStyle: '#ffffff', textAlign: 'center', textBaseline: 'middle', text: '' });
  app.world.addChild(label, 5);

  const setAnchor = (name: Anchor): void => {
    if (sprite) app.world.removeChildNow(sprite);
    // The settings take the preset by name, at construction.
    sprite = new Sprite(240, 150, { image: sheet, framewidth: HERO_FRAME, frameheight: HERO_FRAME, anchorPoint: name });
    sprite.currentTransform.scale(5, 5);
    app.world.addChild(sprite, 1);
    label.setText(`anchorPoint: "${name}"`);
  };
  setAnchor('center');
  app.world.addChild(new Cross(240, 150), 2);

  // Swing about the anchor: the pivot is the same point that sits on pos.
  const swing = { a: -0.5 };
  new Tween(swing)
    .to({ a: 0.5 }, { duration: 1100, yoyo: true, repeat: Infinity })
    .easing(Tween.Easing.Sinusoidal.InOut)
    .onUpdate(() => {
      if (!sprite) return;
      sprite.currentTransform.identity();
      sprite.rotate(swing.a);
      sprite.scale(5, 5);
    })
    .start();

  let i = 0;
  const picker = select(stage.bar, 'anchorPoint', ANCHORS, 'center', (v) => setAnchor(v));
  if (stage.preview) {
    timer.setInterval(() => setAnchor(ANCHORS[++i % ANCHORS.length] ?? 'center'), 1200);
  }
  void picker;
  stage.caption('the cross is pos; pick an anchor and the sprite swings about it');
});
