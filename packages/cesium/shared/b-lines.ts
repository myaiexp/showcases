// Quick coloured polylines for the Core math examples that draw their results
import { type Cartesian3, type Color, Material, type Polyline, PolylineCollection, type Scene } from 'cesium';

export interface Lines {
  /** Adds a polyline; `arrow` puts a PolylineArrow head on its end. */
  /** Removes every line added so far. */
  clear(): void;
  add(positions: Cartesian3[], color: Color, width?: number, arrow?: boolean): Polyline;
}

export function lines(scene: Scene): Lines {
  const collection = scene.primitives.add(new PolylineCollection());
  return {
    clear: () => collection.removeAll(),
    add: (positions, color, width = 2, arrow = false) =>
      collection.add({
        positions,
        width,
        material: Material.fromType(arrow ? 'PolylineArrow' : 'Color', { color }),
      }),
  };
}
