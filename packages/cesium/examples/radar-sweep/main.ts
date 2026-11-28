// A radar sweep written as a Fabric material on an ellipse; contacts flash as the beam passes
import {
  CallbackProperty,
  Cartesian3,
  CesiumWidget,
  Color,
  EllipseGeometry,
  GeometryInstance,
  HeadingPitchRange,
  Material,
  MaterialAppearance,
  Math as CesiumMath,
  Primitive,
} from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

const SITE = { lon: 24.9, lat: 60.3 };
const RADIUS = 120e3; // metres

// Full GLSL source for czm_getMaterial: materialInput.st runs 0..1 across the ellipse.
const SWEEP_SOURCE = `
czm_material czm_getMaterial(czm_materialInput materialInput) {
  czm_material material = czm_getDefaultMaterial(materialInput);
  vec2 p = materialInput.st - 0.5;
  float r = length(p) * 2.0;
  float angle = atan(p.x, p.y) / czm_twoPi + 0.5;          // 0..1 clockwise from north
  float behind = fract(sweep - angle);                      // 0 at the beam, growing behind it
  float beam = pow(1.0 - behind, 18.0);
  float rings = smoothstep(0.015, 0.0, abs(fract(r * 4.0) - 0.5) - 0.48);
  float edge = smoothstep(0.98, 1.0, r);
  material.diffuse = color.rgb * (beam + rings * 0.5 + 0.1);
  material.emission = color.rgb * beam;
  material.alpha = (r > 1.0) ? 0.0 : clamp(beam * 0.9 + rings * 0.35 + 0.08 - edge, 0.0, 1.0);
  return material;
}`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(
    new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits }),
  );
  const scene = widget.scene;

  // A custom Fabric type is cached page-wide under its name on first use, so the name is unique.
  const material = new Material({
    fabric: {
      type: 'ShowcaseCesiumRadarSweep',
      uniforms: { color: Color.LIME, sweep: 0 },
      source: SWEEP_SOURCE,
    },
    translucent: true,
  });
  const centre = Cartesian3.fromDegrees(SITE.lon, SITE.lat);
  const disc = scene.primitives.add(
    new Primitive({
      geometryInstances: new GeometryInstance({
        geometry: new EllipseGeometry({
          center: centre,
          semiMajorAxis: RADIUS,
          semiMinorAxis: RADIUS,
          height: 200,
          vertexFormat: MaterialAppearance.MaterialSupport.TEXTURED.vertexFormat,
        }),
      }),
      appearance: new MaterialAppearance({ material, flat: true }),
    }),
  );
  stage.onDispose(() => scene.primitives.remove(disc));

  // Contacts: each point's colour is a CallbackProperty that brightens just after the beam passes.
  let sweep = 0;
  for (let i = 0; i < 14; i++) {
    const bearing = (i * 137.5) % 360; // degrees clockwise from north
    const range = RADIUS * (0.2 + 0.75 * ((i * 0.618) % 1));
    const east = Math.sin(CesiumMath.toRadians(bearing)) * range;
    const north = Math.cos(CesiumMath.toRadians(bearing)) * range;
    const lat = SITE.lat + north / 111320;
    const lon = SITE.lon + east / (111320 * Math.cos(CesiumMath.toRadians(SITE.lat)));
    widget.entities.add({
      position: Cartesian3.fromDegrees(lon, lat, 400),
      point: {
        pixelSize: 7,
        color: new CallbackProperty(() => {
          const behind = (((sweep - bearing / 360) % 1) + 1) % 1;
          return Color.LIME.withAlpha(Math.max(0.08, 1 - behind * 2.5));
        }, false),
      },
    });
  }

  let rpm = 12;
  stage.loop((dt, t) => {
    sweep = (sweep + (dt * rpm) / 60) % 1;
    material.uniforms.sweep = sweep;
    widget.camera.lookAt(centre, new HeadingPitchRange(t * 0.03, CesiumMath.toRadians(-55), RADIUS * 3.2));
  });

  if (stage.bar) {
    slider(stage.bar, 'Turns per minute', [1, 60, 1], rpm, (v) => (rpm = v));
    slider(stage.bar, 'Hue', [0, 1, 0.01], 0.33, (v) => (material.uniforms.color = Color.fromHsl(v, 1, 0.5)));
  }
  return () => stage.dispose();
};

export default mount;
