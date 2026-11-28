// RimLighting on spheres: a glowing, colour-cycling silhouette
import {
  Cartesian3,
  CesiumWidget,
  Color,
  EllipsoidGeometry,
  GeometryInstance,
  JulianDate,
  Material,
  MaterialAppearance,
  Primitive,
  Transforms,
} from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { lookAt, slateGlobe } from '../../shared/b-view.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  // Fix the clock at noon so models are sunlit whatever time it really is.
  widget.clock.currentTime = JulianDate.fromIso8601('2026-06-21T12:00:00Z');
  slateGlobe(widget);
  lookAt(widget, { lon: 0, lat: 0, height: 300, range: 1800, pitch: -15 });

  const rim = Material.fromType('RimLighting', {
    color: Color.fromCssColorString('#10243c'),
    rimColor: Color.CYAN,
    width: 0.5,
  });
  // RimLighting needs surface normals, which MaterialAppearance's vertex format includes.
  const appearance = new MaterialAppearance({ material: rim, materialSupport: MaterialAppearance.MaterialSupport.BASIC, translucent: false });
  const spots = [-500, 0, 500];
  widget.scene.primitives.add(
    new Primitive({
      geometryInstances: spots.map(
        (x, i) =>
          new GeometryInstance({
            geometry: new EllipsoidGeometry({
              radii: new Cartesian3(180 + i * 40, 180 + i * 40, 180 + i * 40),
              vertexFormat: MaterialAppearance.MaterialSupport.BASIC.vertexFormat,
            }),
            modelMatrix: Transforms.eastNorthUpToFixedFrame(Cartesian3.fromDegrees(x / 111320, 0, 250)),
          }),
      ),
      appearance,
    }),
  );

  let width = 0.5;
  stage.loop((_dt, t) => {
    rim.uniforms.rimColor = Color.fromHsl((t * 0.1) % 1, 0.9, 0.6);
    rim.uniforms.width = width * (0.7 + 0.3 * Math.sin(t * 2));
  });
  stage.loop((dt) => widget.camera.rotateRight(dt * 0.2));

  if (stage.bar) slider(stage.bar, 'width', [0.1, 2, 0.1], width, (v) => (width = v));
  return () => stage.dispose();
};

export default mount;
