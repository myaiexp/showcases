// A star-shaped pipe from PolylineVolumeGeometry
import {
  Cartesian2,
  Cartesian3,
  CesiumWidget,
  Color,
  ColorGeometryInstanceAttribute,
  CornerType,
  GeometryInstance,
  PerInstanceColorAppearance,
  PolylineVolumeGeometry,
  Primitive,
} from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { select } from '../../shared/controls.ts';
import { drift, lookAt, slateGlobe } from '../../shared/b-view.ts';

const names = ['ROUNDED', 'MITERED', 'BEVELED'] as const;
const kinds = { ROUNDED: CornerType.ROUNDED, MITERED: CornerType.MITERED, BEVELED: CornerType.BEVELED };

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  slateGlobe(widget);
  lookAt(widget, { lon: 0, lat: 0, height: 300, range: 4800, pitch: -30 });

  // The cross-section is a list of Cartesian2 points in metres: a six-pointed star.
  const shape = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    const r = i % 2 ? 80 : 170;
    return new Cartesian2(r * Math.cos(a), r * Math.sin(a));
  });
  // The path: lon, lat, height triples with sharp turns so the corner type shows.
  const path = Cartesian3.fromDegreesArrayHeights([
    -0.02, -0.006, 200, -0.006, 0.01, 450, 0.008, -0.01, 250, 0.02, 0.008, 500,
  ]);

  // Geometry is built in a web worker, so all three corner types are made up front and shown in turn.
  const variants = names.map((corner) =>
    widget.scene.primitives.add(
      new Primitive({
        geometryInstances: new GeometryInstance({
          geometry: new PolylineVolumeGeometry({
            polylinePositions: path,
            shapePositions: shape,
            cornerType: kinds[corner],
            vertexFormat: PerInstanceColorAppearance.VERTEX_FORMAT,
          }),
          attributes: { color: ColorGeometryInstanceAttribute.fromColor(Color.MEDIUMPURPLE) },
        }),
        appearance: new PerInstanceColorAppearance({ translucent: false, closed: true }),
      }),
    ),
  );
  const show = (corner: (typeof names)[number]): void => variants.forEach((p, i) => (p.show = names[i] === corner));
  show('ROUNDED');
  drift(stage, widget, 0.25);

  if (stage.preview) stage.every(2500, (i) => show(names[i % 3]!));
  if (stage.bar) select(stage.bar, 'cornerType', names, 'ROUNDED', show);
  return () => stage.dispose();
};

export default mount;
