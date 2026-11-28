// The same zigzag path as three corridors, one for each CornerType
import {
  Cartesian3,
  CesiumWidget,
  Color,
  ColorGeometryInstanceAttribute,
  CornerType,
  CorridorGeometry,
  GeometryInstance,
  PerInstanceColorAppearance,
  Primitive,
} from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider, toggle } from '../../shared/controls.ts';
import { drift, lookAt, slateGlobe } from '../../shared/b-view.ts';

const corners = [
  ['ROUNDED', CornerType.ROUNDED, Color.DEEPSKYBLUE],
  ['MITERED', CornerType.MITERED, Color.ORANGE],
  ['BEVELED', CornerType.BEVELED, Color.LIMEGREEN],
] as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  slateGlobe(widget);
  lookAt(widget, { lon: 0, lat: 0.011, range: 12000, pitch: -60 });

  let width = 420;
  let raised = true;
  let built: Primitive[] = [];

  const rebuild = (): void => {
    for (const p of built) widget.scene.primitives.remove(p);
    built = corners.map(([, cornerType, color], row) => {
      const lat = (row - 1) * 0.022;
      // Same zigzag shifted north by `lat` degrees for each corner type.
      const zig = [-0.04, 0, -0.015, 0.012, 0, -0.012, 0.015, 0.01, 0.04, -0.004].map((v, i) => [i < 9 ? (i - 4.5) * 0.009 : 0.04, lat + v]);
      return widget.scene.primitives.add(
        new Primitive({
          geometryInstances: new GeometryInstance({
            geometry: new CorridorGeometry({
              positions: Cartesian3.fromDegreesArray(zig.flat()),
              width,
              cornerType,
              height: 0,
              extrudedHeight: raised ? 120 : undefined,
              vertexFormat: PerInstanceColorAppearance.VERTEX_FORMAT,
            }),
            attributes: { color: ColorGeometryInstanceAttribute.fromColor(color.withAlpha(0.9)) },
          }),
          appearance: new PerInstanceColorAppearance({ translucent: false }),
        }),
      );
    });
  };
  rebuild();
  drift(stage, widget, 0.12);

  if (stage.bar) {
    slider(stage.bar, 'Width (m)', [60, 500, 10], width, (v) => ((width = v), rebuild()));
    toggle(stage.bar, 'Extruded', raised, (v) => ((raised = v), rebuild()));
  }
  return () => stage.dispose();
};

export default mount;
