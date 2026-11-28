// Bloom: bright lights glow over a dark city
import { Cartesian3, CesiumWidget, PointPrimitiveCollection } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider, toggle } from '../../shared/controls.ts';
import { city } from '../../shared/b-city.ts';
import { drift, hue } from '../../shared/b-view.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  const towers = await city(stage, widget);
  if (!towers) return () => stage.dispose();

  // Points of light above the street: bright pixels are what bloom spreads.
  const lights = widget.scene.primitives.add(new PointPrimitiveCollection());
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    lights.add({
      position: Cartesian3.fromDegrees(0.0011 * Math.cos(a), 0.0008 * Math.sin(a), 6),
      color: hue(i, 40, 1, 0.65),
      pixelSize: 8,
    });
  }

  const bloom = widget.scene.postProcessStages.bloom;
  bloom.enabled = true;
  bloom.uniforms.contrast = 128;
  bloom.uniforms.brightness = -0.3;
  bloom.uniforms.sigma = 3;
  bloom.uniforms.delta = 1;
  bloom.uniforms.glowOnly = false;

  stage.loop((_dt, t) => {
    for (let i = 0; i < lights.length; i++) lights.get(i).pixelSize = 6 + 4 * Math.sin(t * 3 + i);
  });
  drift(stage, widget, 0.15);

  if (stage.bar) {
    toggle(stage.bar, 'Bloom', true, (v) => (bloom.enabled = v));
    toggle(stage.bar, 'glowOnly', false, (v) => (bloom.uniforms.glowOnly = v));
    slider(stage.bar, 'contrast', [-255, 255, 5], 128, (v) => (bloom.uniforms.contrast = v));
    slider(stage.bar, 'brightness', [-1, 1, 0.05], -0.3, (v) => (bloom.uniforms.brightness = v));
    slider(stage.bar, 'sigma', [1, 10, 0.5], 3, (v) => (bloom.uniforms.sigma = v));
  }
  return () => stage.dispose();
};

export default mount;
