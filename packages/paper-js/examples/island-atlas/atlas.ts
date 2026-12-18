// The atlas: owns the layers, builds a new island (offsets once, buffered), lays the sheet out, exports SVG
import paper from 'paper';
import { createCompass, type Compass } from './compass.ts';
import { paintChart } from './contours.ts';
import { paintCartouche, paintFrame, paintSheet, placeCompass } from './furniture.ts';
import { generateIsland, SCENE_H, SCENE_W, type Island } from './island.ts';
import { addLabels } from './labels.ts';
import { createRoutes, type Routes } from './route.ts';

export interface Atlas {
  newIsland(): void;
  clearRoutes(): void;
  /** Arranges the sheet for a canvas of this size, leaving `inset` CSS px free at the top. */
  layout(size: { width: number; height: number }, inset: number): void;
  /** Call once the fonts have loaded: names, the compass N and the cartouche get their faces. */
  fontsReady(): void;
  exportSvg(): string;
  /** A believable drag across the current island, in project coordinates. */
  demoRoute(): paper.Point[];
  routes: Routes;
}

/** `later(fn)` runs fn after a short pause in the stage's scope and timers (the offsets are spread out). */
export function createAtlas(scope: paper.PaperScope, later: (fn: () => void) => void): Atlas {
  const backdrop = new paper.Group();
  const chartSlot = new paper.Group();
  const furniture = new paper.Group();
  const compass: Compass = createCompass(furniture);
  const routeLayer = new paper.Group();
  let island: Island | null = null;
  let rings: paper.Path[] = [];
  let ready = false;
  let done = false;
  let size = { width: 0, height: 0 };
  let sea = new paper.Rectangle(0, 0, 0, 0);
  const dress = new paper.Group();
  furniture.addChild(dress);
  compass.group.bringToFront();

  const routes = createRoutes(routeLayer, () => island, () => ready);

  const title = (): string => (island ? `Isle of ${island.name}` : 'Island atlas');
  const redress = (): void => {
    dress.removeChildren();
    if (!size.width) return;
    const px = 1 / scope.view.zoom;
    const at = placeCompass(compass, sea, px);
    paintFrame(dress, scope.view.bounds, sea, at, px);
    if (ready) paintCartouche(dress, sea, px, title(), size.width >= 520);
    compass.group.bringToFront();
  };

  const labels = (): void => {
    const group = chartSlot.firstChild as paper.Group | null;
    if (ready && island && group && done && !group.data.named) {
      group.data.named = true;
      addLabels(group, island, rings);
    }
  };

  const atlas: Atlas = {
    routes,
    newIsland() {
      routes.clear();
      done = false;
      chartSlot.removeChildren();
      island = generateIsland(Math.floor(Math.random() * 2 ** 31));
      const chart = paintChart(island);
      rings = chart.rings;
      chart.group.buffered = true;
      chartSlot.addChild(chart.group);
      redress();
      // One offset per step, a beat apart: the chart is surveyed outward without a long stall.
      const mine = island;
      const run = (i: number): void => {
        if (island !== mine) return;
        const step = chart.steps[i];
        if (!step) {
          done = true;
          labels();
          return;
        }
        step();
        later(() => run(i + 1));
      };
      run(0);
    },
    clearRoutes: () => routes.clear(),
    layout(next, top) {
      size = next;
      const view = scope.view;
      const bar = Math.min(top, next.height * 0.35);
      const zoom = Math.min(next.width / SCENE_W, (next.height - bar) / SCENE_H);
      view.zoom = zoom;
      view.center = new paper.Point(SCENE_W / 2, SCENE_H / 2 - bar / (2 * zoom));
      const px = 1 / zoom;
      sea = paintSheet(backdrop, view.bounds, 7 * px);
      redress();
    },
    fontsReady() {
      ready = true;
      compass.mark();
      labels();
      redress();
    },
    exportSvg() {
      scope.project.deselectAll();
      return scope.project.exportSVG({ asString: true, bounds: scope.view.bounds.clone(), precision: 2 }) as string;
    },
    demoRoute() {
      const b = island?.coarse.bounds ?? new paper.Rectangle(150, 140, 340, 240);
      const y = b.center.y + (Math.random() - 0.5) * b.height * 0.5;
      const sway = (Math.random() < 0.5 ? -1 : 1) * b.height * 0.28;
      const points: paper.Point[] = [];
      for (let i = 0; i <= 9; i++) {
        const t = i / 9;
        points.push(new paper.Point(b.left - 60 + (b.width + 120) * t, y + Math.sin(t * Math.PI * 1.4) * sway));
      }
      return points;
    },
  };
  return atlas;
}
