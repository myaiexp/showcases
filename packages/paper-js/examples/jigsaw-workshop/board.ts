// The board: backdrop, faint guide picture, and where loose pieces get scattered
import paper from 'paper';
import { SCENE_H, SCENE_W } from './art.ts';

/** Repaints the backdrop over the whole visible area and the guide on the scene rectangle. */
export function paintBoard(board: paper.Group, view: paper.View, guide: paper.SymbolDefinition | null): void {
  const { Path, Color, Rectangle, Point } = paper;
  board.removeChildren();
  const b = view.bounds;
  const reach = Math.max(b.width, b.height) * 0.75;
  board.addChild(
    new Path.Rectangle({
      rectangle: b,
      fillColor: new Color({ gradient: { stops: [['#2a2150', 0], ['#14102e', 1]], radial: true }, origin: b.center, destination: b.center.add(new Point(reach, 0)) }),
    }),
  );
  board.addChild(
    new Path.Rectangle({
      rectangle: new Rectangle(0, 0, SCENE_W, SCENE_H),
      fillColor: new Color(1, 0.9, 0.75, 0.05),
      strokeColor: new Color(1, 0.86, 0.66, 0.3),
      strokeWidth: 1.5,
      dashArray: [7, 7],
    }),
  );
  if (guide) {
    const img = guide.place();
    img.opacity = 0.07;
    board.addChild(img);
  }
}
