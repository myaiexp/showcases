// Subclass Draggable for the thing you pick up and DropTarget for where it lands
import { Application, Draggable, DropTarget, event, Stage, state, timer, Tween, type Renderer } from 'melonjs';
import { melonExample } from '../../shared/frame.ts';

class Crate extends Draggable {
  readonly color: string;
  constructor(x: number, y: number, color: string) {
    super(x, y, 60, 60);
    this.anchorPoint.set(0, 0);
    this.color = color;
  }
  override draw(renderer: Renderer): void {
    renderer.lineWidth = 2; // a 1px line vanishes when the view is scaled down
    renderer.setColor(this.color);
    renderer.fillRect(this.pos.x, this.pos.y, this.width, this.height);
    renderer.setColor('#00000066');
    renderer.strokeRect(this.pos.x + 2, this.pos.y + 2, this.width - 4, this.height - 4);
  }
}

class Slot extends DropTarget {
  held: Draggable | null = null;
  constructor(x: number, y: number) {
    super(x, y, 90, 90);
    this.anchorPoint.set(0, 0);
  }
  override draw(renderer: Renderer): void {
    renderer.lineWidth = 2; // a 1px line vanishes when the view is scaled down
    renderer.setColor(this.held ? '#39d98a' : '#34456a');
    renderer.strokeRect(this.pos.x, this.pos.y, this.width, this.height);
  }
  // Called when a dragged crate is released over this target.
  override drop(draggable: Draggable): void {
    this.held = draggable;
    draggable.setPosition(this.pos.x + 15, this.pos.y + 15);
  }
}

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  state.set(state.PLAY, new Stage());
  state.change(state.PLAY, true);

  const slot = new Slot(300, 80);
  const crate = new Crate(70, 90, '#ff6b6b');
  const other = new Crate(70, 20, '#4cc3ff');
  app.world.addChild(slot, 1);
  app.world.addChild(crate, 2);
  app.world.addChild(other, 2);

  const readout = stage.readout();
  let ends = 0;
  // DRAGEND fires when a drag is released on the draggable itself.
  const onEnd = (): void => {
    if (readout) readout.textContent = `DRAGEND events: ${++ends}   slot holds a crate: ${slot.held !== null}`;
  };
  event.on(event.DRAGEND, onEnd);
  stage.onDispose(() => event.off(event.DRAGEND, onEnd));

  if (stage.preview) {
    // No pointer in a card: slide the crate over the slot and drop it, then take it out again.
    const go = (): void => {
      slot.held = null;
      crate.setPosition(70, 90);
      new Tween(crate.pos)
        .to({ x: 310, y: 90 }, { duration: 1200 })
        .easing(Tween.Easing.Cubic.InOut)
        .onComplete(() => slot.drop(crate))
        .start();
    };
    go();
    timer.setInterval(go, 3200);
  }
  stage.caption('drag a crate into the slot');
});
