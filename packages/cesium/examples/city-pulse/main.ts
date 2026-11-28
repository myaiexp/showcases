// A grid of towers drawn as one Primitive; a wave recolours them per instance under bloom
import {
  BoxGeometry,
  Cartesian3,
  CesiumWidget,
  Color,
  ColorGeometryInstanceAttribute,
  GeometryInstance,
  HeadingPitchRange,
  JulianDate,
  Math as CesiumMath,
  Matrix4,
  PerInstanceColorAppearance,
  Primitive,
  Transforms,
} from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider, toggle } from '../../shared/controls.ts';

const CENTRE = Cartesian3.fromDegrees(24.94, 60.17);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(
    new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits }),
  );
  const scene = widget.scene;
  widget.clock.currentTime = JulianDate.fromIso8601('2026-12-21T16:00:00Z'); // dusk in Helsinki
  scene.globe.enableLighting = true;

  // Every tower is a GeometryInstance with its own id and colour; one Primitive batches them all.
  const n = stage.preview ? 12 : 20;
  const spacing = 60;
  const enu = Transforms.eastNorthUpToFixedFrame(CENTRE);
  const instances: GeometryInstance[] = [];
  const towers: { id: string; x: number; y: number }[] = [];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const x = (i - n / 2) * spacing;
      const y = (j - n / 2) * spacing;
      const h = 30 + 220 * Math.exp(-(x * x + y * y) / (2 * (n * spacing * 0.3) ** 2)) * (0.5 + 0.5 * Math.abs(Math.sin(i * 7.1 + j * 3.3)));
      const id = `tower-${i}-${j}`;
      instances.push(
        new GeometryInstance({
          id,
          geometry: BoxGeometry.fromDimensions({
            dimensions: new Cartesian3(36, 36, h),
            vertexFormat: PerInstanceColorAppearance.VERTEX_FORMAT,
          }),
          // The box is centred on its origin: lift it by half its height in the local east-north-up frame.
          modelMatrix: Matrix4.multiplyByTranslation(enu, new Cartesian3(x, y, h / 2), new Matrix4()),
          attributes: { color: ColorGeometryInstanceAttribute.fromColor(Color.DARKSLATEGRAY) },
        }),
      );
      towers.push({ id, x, y });
    }
  }
  const city = scene.primitives.add(
    new Primitive({ geometryInstances: instances, appearance: new PerInstanceColorAppearance({ closed: true }) }),
  );
  stage.onDispose(() => scene.primitives.remove(city));

  // Bloom spreads the bright tower colours into a glow; it is one of the collection's built-in stages.
  const bloom = scene.postProcessStages.bloom;
  bloom.enabled = true;
  bloom.uniforms.contrast = 119;
  bloom.uniforms.brightness = -0.4;
  bloom.uniforms.sigma = 3;

  // Per-instance attributes can be rewritten every frame without rebuilding the batch.
  const colour = new Color();
  let speed = 1;
  let phase = 0;
  stage.loop((dt, t) => {
    if (!city.ready) return;
    phase += dt * speed;
    for (const tower of towers) {
      const d = Math.hypot(tower.x, tower.y) / 120 - phase * 2;
      const wave = Math.max(0, Math.cos(d)) ** 6;
      Color.fromHsl(0.55 + 0.3 * wave, 0.9, 0.12 + 0.55 * wave, 1, colour);
      city.getGeometryInstanceAttributes(tower.id).color = ColorGeometryInstanceAttribute.toValue(colour);
    }
    widget.camera.lookAt(CENTRE, new HeadingPitchRange(t * 0.08, CesiumMath.toRadians(-28), n * spacing * 1.6));
  });

  if (stage.bar) {
    toggle(stage.bar, 'Bloom', true, (v) => (bloom.enabled = v));
    slider(stage.bar, 'Wave speed', [0, 3, 0.1], speed, (v) => (speed = v));
    slider(stage.bar, 'Bloom sigma', [1, 10, 0.5], 3, (v) => (bloom.uniforms.sigma = v));
  }
  return () => stage.dispose();
};

export default mount;
