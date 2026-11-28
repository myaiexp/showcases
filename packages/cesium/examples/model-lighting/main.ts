// Model lightColor and image-based lighting on three airliners
import { Cartesian2, Cartesian3, CesiumWidget, ImageBasedLighting, JulianDate, Matrix4, Transforms } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { airplane } from '../../shared/models.ts';
import { addModel } from '../../shared/b-model.ts';
import { drift, lookAt, slateGlobe } from '../../shared/b-view.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  slateGlobe(widget);
  widget.clock.currentTime = JulianDate.fromIso8601('2026-06-21T14:00:00Z');
  lookAt(widget, { lon: 0, lat: 0, height: 60, range: 210, pitch: -20, heading: 0 });

  const at = (north: number) =>
    Transforms.eastNorthUpToFixedFrame(Cartesian3.fromDegrees(0, north / 111320, 60), undefined, new Matrix4());
  const [plain, sun, sky] = await Promise.all([
    addModel(stage, widget.scene, { url: airplane(), modelMatrix: at(-45) }),
    // lightColor multiplies the light that hits the model (1,1,1 is the default).
    addModel(stage, widget.scene, { url: airplane(), modelMatrix: at(0), lightColor: new Cartesian3(1, 1, 1) }),
    // imageBasedLightingFactor is (diffuse, specular) strength of the sky's contribution.
    addModel(stage, widget.scene, {
      url: airplane(),
      modelMatrix: at(45),
      imageBasedLighting: new ImageBasedLighting({ imageBasedLightingFactor: new Cartesian2(1, 1) }),
    }),
  ]);
  if (!plain || !sun || !sky) return () => stage.dispose();

  let strength = 1;
  let sunBoost = 1;
  stage.loop((_dt, t) => {
    const k = sunBoost * (0.15 + 1.6 * (0.5 + 0.5 * Math.sin(t * 1.2)));
    sun.lightColor = new Cartesian3(k, k * 0.95, k * 0.85);
    const f = strength * (0.5 + 0.5 * Math.sin(t * 1.2 + 2));
    sky.imageBasedLighting.imageBasedLightingFactor = new Cartesian2(f, f);
  });
  drift(stage, widget, 0.15);

  if (stage.bar) {
    slider(stage.bar, 'lightColor boost (middle)', [0, 2, 0.1], sunBoost, (v) => (sunBoost = v));
    slider(stage.bar, 'IBL factor (right)', [0, 1, 0.1], strength, (v) => (strength = v));
  }
  return () => stage.dispose();
};

export default mount;
