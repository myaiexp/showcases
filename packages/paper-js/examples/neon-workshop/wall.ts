// The night brick wall: a PatternDefinition tile of bricks, a vignette, and the layout over the view
import paper from 'paper';

const TILE_W = 80;
const TILE_H = 40;
const BRICKS = ['#2b1f1d', '#261c1b', '#2f2321', '#231a19', '#2a2020'];

/** One 80 x 40 tile: mortar, then two courses of bricks, the second shifted by half a brick. */
function brickTile(): paper.PatternDefinition {
  const { Path, Group, Rectangle, Color, PatternDefinition } = paper;
  const group = new Group();
  group.addChild(new Path.Rectangle({ rectangle: new Rectangle(0, 0, TILE_W, TILE_H), fillColor: new Color('#14100f') }));
  // [x, y, width] of every brick; the half bricks of the second course sit at the tile's edges.
  const bricks: [number, number, number][] = [
    [0, 0, 40],
    [40, 0, 40],
    [0, 20, 20],
    [20, 20, 40],
    [60, 20, 20],
  ];
  bricks.forEach(([x, y, w], i) => {
    const r = new Rectangle(x + 1, y + 1, w - 2, 18);
    group.addChild(new Path.Rectangle({ rectangle: r, fillColor: new Color(BRICKS[i % BRICKS.length]!) }));
    // A thin lit edge on top of each brick, so the wall has a little relief.
    group.addChild(new Path.Rectangle({ rectangle: new Rectangle(r.x, r.y, r.width, 1.4), fillColor: new Color(1, 1, 1, 0.035) }));
  });
  return new PatternDefinition(group, { tile: new Rectangle(0, 0, TILE_W, TILE_H) });
}

export interface Wall {
  /** Covers `bounds` with bricks and the vignette; call after every resize. */
  layout(bounds: paper.Rectangle): void;
}

/** The backdrop group sits at the bottom of the project; the caller's layers go above it. */
export function createWall(): Wall {
  const { Path, Group, Color, Gradient, GradientStop } = paper;
  const pattern = brickTile();
  const group = new Group();
  group.sendToBack();
  return {
    layout(bounds) {
      group.removeChildren();
      const bricks = new Path.Rectangle({ rectangle: bounds, fillColor: new Color(pattern) });
      const g = new Gradient();
      g.radial = true;
      g.stops = [
        new GradientStop(new Color(0.03, 0.02, 0.04, 0), 0.25),
        new GradientStop(new Color(0.03, 0.02, 0.04, 0.78), 1),
      ];
      const from = bounds.center;
      const reach = Math.hypot(bounds.width, bounds.height) * 0.55;
      const shade = new Path.Rectangle({
        rectangle: bounds,
        fillColor: new Color(g, from, from.add(new paper.Point(reach, 0))),
      });
      group.addChildren([bricks, shade]);
    },
  };
}
