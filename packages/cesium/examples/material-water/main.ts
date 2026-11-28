// The Water material with Cesium's own normal map
import { buildModuleUrl, CesiumWidget, Color, JulianDate, Material } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { lookAt, slateGlobe } from '../../shared/b-view.ts';
import { patch } from '../../shared/b-patch.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits, shouldAnimate: false }));
  slateGlobe(widget, '#0a1a2a');
  // Fix the clock at local noon so the sun is high and the specular highlight shows.
  widget.clock.currentTime = JulianDate.fromIso8601('2026-06-21T12:00:00Z');
  lookAt(widget, { lon: 0, lat: 0, range: 4500, pitch: -30, heading: 200 });

  const water = Material.fromType('Water', {
    baseWaterColor: new Color(0.05, 0.25, 0.4, 0.9),
    blendColor: new Color(0.0, 0.5, 0.6, 0.6),
    // The package ships a seamless water normal map.
    normalMap: buildModuleUrl('Assets/Textures/waterNormals.jpg'),
    frequency: 500,
    animationSpeed: 0.03,
    amplitude: 4,
    specularIntensity: 0.6,
  });
  patch(widget.scene, water, [-0.05, -0.04, 0.05, 0.04]);

  if (stage.bar) {
    slider(stage.bar, 'frequency', [100, 3000, 100], 500, (v) => (water.uniforms.frequency = v));
    slider(stage.bar, 'amplitude', [0, 10, 0.5], 4, (v) => (water.uniforms.amplitude = v));
    slider(stage.bar, 'animationSpeed', [0, 0.2, 0.01], 0.03, (v) => (water.uniforms.animationSpeed = v));
    slider(stage.bar, 'specularIntensity', [0, 2, 0.1], 0.6, (v) => (water.uniforms.specularIntensity = v));
  }
  stage.loop((dt) => widget.camera.rotateRight(dt * 0.06));
  return () => stage.dispose();
};

export default mount;
