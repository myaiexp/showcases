// The Fade material: a colour that fades with distance from a point
import { Cartesian2, CesiumWidget, Color, Material } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider, toggle } from '../../shared/controls.ts';
import { lookAt, slateGlobe } from '../../shared/b-view.ts';
import { patch } from '../../shared/b-patch.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  slateGlobe(widget);
  lookAt(widget, { lon: 0, lat: 0, range: stage.preview ? 5000 : 4000, pitch: -90 });

  // Fade runs from fadeInColor at `time` to fadeOutColor `maximumDistance` away, in texture coordinates.
  const fade = Material.fromType('Fade', {
    fadeInColor: Color.fromCssColorString('#ffd166'),
    fadeOutColor: Color.fromCssColorString('#ffd166').withAlpha(0),
    maximumDistance: 0.35,
    repeat: true,
    fadeDirection: { x: true, y: true },
    time: new Cartesian2(0.5, 0.5),
  });
  patch(widget.scene, fade, [-0.02, -0.02, 0.02, 0.02]);

  let orbit = true;
  let radius = 0.3;
  stage.loop((_dt, t) => {
    if (orbit) fade.uniforms.time = new Cartesian2(0.5 + radius * Math.cos(t * 1.2), 0.5 + radius * Math.sin(t * 1.2));
  });

  if (stage.bar) {
    toggle(stage.bar, 'Move the point', true, (v) => (orbit = v));
    slider(stage.bar, 'Orbit radius', [0, 0.5, 0.05], radius, (v) => (radius = v));
    slider(stage.bar, 'maximumDistance', [0.05, 1, 0.05], 0.35, (v) => (fade.uniforms.maximumDistance = v));
    toggle(stage.bar, 'repeat', true, (v) => (fade.uniforms.repeat = v));
  }
  return () => stage.dispose();
};

export default mount;
