// A small block of towers on a slate ground
import { Cartesian3, type CesiumWidget, JulianDate, Matrix4, type Model, Transforms } from 'cesium';
import type { Stage } from './stage.ts';
import { addModel } from './b-model.ts';
import { tower } from './models.ts';
import { lookAt, slateGlobe } from './b-view.ts';

const heights = [40, 90, 60, 120, 70, 50, 100, 45, 80];

/** Nine towers in a 3x3 grid at (0, 0), a daylit clock and a camera looking over them; undefined if disposed. */
export async function city(stage: Stage, widget: CesiumWidget, range = 260): Promise<Model[] | undefined> {
  slateGlobe(widget, '#2d3b4a');
  widget.clock.currentTime = JulianDate.fromIso8601('2026-06-21T14:30:00Z');
  lookAt(widget, { lon: 0, lat: 0, height: 40, range, pitch: -22, heading: 30 });
  const models = await Promise.all(
    heights.map((h, i) =>
      addModel(stage, widget.scene, {
        url: tower(h),
        modelMatrix: Transforms.eastNorthUpToFixedFrame(
          Cartesian3.fromDegrees(((i % 3) - 1) * 0.00055, (Math.floor(i / 3) - 1) * 0.0004, 0),
          undefined,
          new Matrix4(),
        ),
      }),
    ),
  );
  return models.every((m) => m) ? (models as Model[]) : undefined;
}
