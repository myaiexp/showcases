// A star with a hole as PolygonGeometry: flat, extruded, floating
import {
  Cartesian3,
  CesiumWidget,
  Color,
  ColorGeometryInstanceAttribute,
  GeometryInstance,
  PerInstanceColorAppearance,
  PolygonGeometry,
  PolygonHierarchy,
  PolygonOutlineGeometry,
  Primitive,
} from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { select, toggle } from '../../shared/controls.ts';
import { drift, lookAt, slateGlobe } from '../../shared/b-view.ts';

const shapes = ['Flat', 'Extruded', 'Floating'] as const;
type Shape = (typeof shapes)[number];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  slateGlobe(widget);
  lookAt(widget, { lon: 0, lat: 0, height: 400, range: 9000, pitch: -40 });

  // A five-pointed star, and a round hole in its middle, as lon/lat degree pairs.
  const ring = (points: number, inner: number, outer: number): number[] =>
    Array.from({ length: points * 2 }, (_, i) => {
      const a = (i / (points * 2)) * Math.PI * 2;
      const r = i % 2 ? inner : outer;
      return [r * Math.cos(a), r * Math.sin(a)];
    }).flat();
  const star = Cartesian3.fromDegreesArray(ring(5, 0.012, 0.03));
  const hole = Cartesian3.fromDegreesArray(ring(12, 0.0075, 0.0075).reverse());
  const hierarchy = new PolygonHierarchy(star, [new PolygonHierarchy(hole)]);

  let shape: Shape = 'Extruded';
  let closeTop = true;
  let closeBottom = true;
  // Geometry is built in a web worker, so every shape is made up front and only shown or hidden.
  let built: Partial<Record<Shape, Primitive[]>> = {};
  const showOnly = (): void => {
    for (const [name, list] of Object.entries(built)) for (const p of list) p.show = name === shape;
  };

  const rebuild = (): void => {
    for (const list of Object.values(built)) for (const p of list) widget.scene.primitives.remove(p);
    built = {};
    for (const name of shapes) {
      const heights = {
        Flat: { height: 0, extrudedHeight: undefined },
        Extruded: { height: 0, extrudedHeight: 900 },
        Floating: { height: 600, extrudedHeight: 1100 },
      }[name];
      const solid = new Primitive({
        geometryInstances: new GeometryInstance({
          geometry: new PolygonGeometry({
            polygonHierarchy: hierarchy,
            ...heights,
            closeTop,
            closeBottom,
            vertexFormat: PerInstanceColorAppearance.VERTEX_FORMAT,
          }),
          attributes: { color: ColorGeometryInstanceAttribute.fromColor(Color.GOLD.withAlpha(0.8)) },
        }),
        appearance: new PerInstanceColorAppearance(),
      });
      // The outline geometry takes the same hierarchy and heights.
      const outline = new Primitive({
        geometryInstances: new GeometryInstance({
          geometry: new PolygonOutlineGeometry({ polygonHierarchy: hierarchy, ...heights }),
          attributes: { color: ColorGeometryInstanceAttribute.fromColor(Color.WHITE) },
        }),
        appearance: new PerInstanceColorAppearance({ flat: true, translucent: false }),
      });
      built[name] = [widget.scene.primitives.add(solid), widget.scene.primitives.add(outline)];
    }
    showOnly();
  };
  rebuild();
  drift(stage, widget, 0.2);

  if (stage.preview) stage.every(2600, (i) => ((shape = shapes[i % shapes.length]!), showOnly()));
  if (stage.bar) {
    select(stage.bar, 'Shape', shapes, shape, (v) => ((shape = v), showOnly()));
    toggle(stage.bar, 'closeTop', true, (v) => ((closeTop = v), rebuild()));
    toggle(stage.bar, 'closeBottom', true, (v) => ((closeBottom = v), rebuild()));
  }
  return () => stage.dispose();
};

export default mount;
