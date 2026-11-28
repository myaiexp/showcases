// Fabric components: three materials written as GLSL snippets
import { CesiumWidget, Color, Material } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { lookAt, slateGlobe } from '../../shared/b-view.ts';
import { patch, row } from '../../shared/b-patch.ts';
import { tiles } from '../../shared/b-sprites.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  slateGlobe(widget);
  lookAt(widget, { lon: 0, lat: 0, range: stage.preview ? 4400 : 3400, pitch: -90 });

  // 1. No uniforms: `materialInput.st` (0..1 across the surface) becomes the colour.
  const coords = new Material({ fabric: { components: { diffuse: 'vec3(materialInput.st, 0.0)' } } });

  // 2. Our own Color material: a uniform feeds both diffuse and alpha.
  const tint = new Material({
    fabric: {
      uniforms: { color: Color.fromCssColorString('#ff6b9d'), pulse: 0 },
      components: {
        diffuse: 'color.rgb * (0.6 + 0.4 * pulse)',
        alpha: 'color.a',
        emission: 'color.rgb * pulse * 0.3',
      },
    },
  });

  // 3. Our own DiffuseMap: an image uniform sampled at scrolling coordinates.
  const scroll = new Material({
    fabric: {
      uniforms: { image: tiles('#ffd166', '#26547c', 64, 4), shift: 0, speed: 1 },
      components: { diffuse: 'texture(image, fract(materialInput.st * 3.0 + vec2(shift, 0.0))).rgb' },
    },
  });
  [coords, tint, scroll].forEach((m, i) => patch(widget.scene, m, row(i, 3)));

  let speed = 1;
  stage.loop((_dt, t) => {
    tint.uniforms.pulse = 0.5 + 0.5 * Math.sin(t * 2.5);
    scroll.uniforms.shift = (t * 0.25 * speed) % 1;
  });

  if (stage.bar) slider(stage.bar, 'Scroll speed', [0, 4, 0.25], 1, (v) => (speed = v));
  return () => stage.dispose();
};

export default mount;
