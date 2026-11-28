// World-atlas TopoJSON loaded as a data source, every country extruded and coloured by its size
import {
  Cartesian3,
  CesiumWidget,
  Color,
  ColorMaterialProperty,
  ConstantProperty,
  GeoJsonDataSource,
  JulianDate,
  Rectangle,
} from 'cesium';
import countries from 'world-atlas/countries-110m.json';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

const EARTH_RADIUS = 6371e3;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(
    new CesiumWidget(stage.container, {
      baseLayer: naturalEarth(),
      creditContainer: stage.credits,
      // 3D only: no 2D copies of the geometry, which polygons touching the antimeridian break.
      scene3DOnly: true,
    }),
  );
  widget.scene.globe.enableLighting = false;

  // GeoJsonDataSource reads TopoJSON as well: each country becomes one entity per polygon.
  // Antarctica is left out: a polygon around the pole extruded 2000 km is a huge mesh for nothing.
  const topology = {
    ...countries,
    objects: {
      countries: {
        ...countries.objects.countries,
        geometries: countries.objects.countries.geometries.filter((g) => g.properties.name !== 'Antarctica'),
      },
    },
  };
  const source = await GeoJsonDataSource.load(topology, { stroke: Color.BLACK, strokeWidth: 1 });
  if (stage.disposed) return () => {};

  // Rough polygon area from its bounding rectangle, in km², sets height and colour.
  const now = JulianDate.now();
  const polygons = source.entities.values.filter((e) => e.polygon);
  const sizes = polygons.map((e) => {
    const hierarchy = e.polygon!.hierarchy!.getValue(now) as { positions: Cartesian3[] };
    const r = Rectangle.fromCartesianArray(hierarchy.positions);
    const lat = (r.north + r.south) / 2;
    return (r.width * Math.cos(lat) * r.height * EARTH_RADIUS ** 2) / 1e6;
  });
  const largest = Math.max(...sizes);
  let scale = 1;
  const apply = (): void => {
    polygons.forEach((e, i) => {
      const t = Math.sqrt(sizes[i]! / largest);
      // The graphics' fields are Properties: plain values are wrapped in Constant/ColorMaterial ones.
      e.polygon!.extrudedHeight = new ConstantProperty((200e3 + t * 1800e3) * scale);
      e.polygon!.material = new ColorMaterialProperty(Color.fromHsl(0.6 - t * 0.6, 0.85, 0.55));
      e.polygon!.outline = new ConstantProperty(false);
    });
  };
  // Style before adding: restyling polygons the scene is already batching mixes two geometry layouts.
  apply();
  await widget.dataSources.add(source);

  widget.camera.setView({
    destination: Cartesian3.fromDegrees(15, 10, stage.preview ? 24e6 : 20e6),
  });
  stage.loop((dt) => widget.camera.rotateRight(dt * 0.06));

  if (stage.bar) slider(stage.bar, 'Height scale', [0.2, 3, 0.1], 1, (v) => ((scale = v), apply()));
  return () => stage.dispose();
};

export default mount;
