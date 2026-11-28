// A winding wall from WallGeometry with a floating band
import {
  Cartesian3,
  CesiumWidget,
  Color,
  ColorGeometryInstanceAttribute,
  GeometryInstance,
  PerInstanceColorAppearance,
  Primitive,
  WallGeometry,
} from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { drift, lookAt, slateGlobe } from '../../shared/b-view.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  slateGlobe(widget);
  lookAt(widget, { lon: 0, lat: 0, range: 6800, pitch: -28 });

  // A sine-shaped ground track, 24 points, as lon/lat degrees.
  const count = 24;
  const track = Array.from({ length: count }, (_, i) => [(i / (count - 1) - 0.5) * 0.06, Math.sin(i * 0.5) * 0.008]);
  const positions = Cartesian3.fromDegreesArray(track.flat());
  let scale = 1;
  const walls: Primitive[] = [];

  const rebuild = (): void => {
    for (const w of walls.splice(0)) widget.scene.primitives.remove(w);
    // One height per position: the wall's top. minimumHeights lifts the bottom edge off the ground.
    const tops = positions.map((_, i) => (400 + 250 * Math.sin(i * 0.7)) * scale);
    const make = (maximumHeights: number[], minimumHeights: number[] | undefined, color: Color): Primitive =>
      widget.scene.primitives.add(
        new Primitive({
          geometryInstances: new GeometryInstance({
            geometry: new WallGeometry({
              positions,
              maximumHeights,
              minimumHeights,
              vertexFormat: PerInstanceColorAppearance.VERTEX_FORMAT,
            }),
            attributes: { color: ColorGeometryInstanceAttribute.fromColor(color) },
          }),
          appearance: new PerInstanceColorAppearance({ closed: false }),
        }),
      );
    walls.push(make(tops, undefined, Color.TOMATO.withAlpha(0.85)));
    walls.push(
      make(
        tops.map((h) => h + 450 * scale),
        tops.map((h) => h + 150 * scale),
        Color.CYAN.withAlpha(0.6),
      ),
    );
  };
  rebuild();
  drift(stage, widget, 0.15);

  if (stage.bar) slider(stage.bar, 'Height scale', [0.3, 2, 0.1], 1, (v) => ((scale = v), rebuild()));
  return () => stage.dispose();
};

export default mount;
