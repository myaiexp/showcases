// Rect fill(coord, color): ripples from three drifting sources, one fragment shader per pixel
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 400 });
  const { width, height, dpi } = stage;
  const renderer = stage.own(cm.webgl({ width, height, dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const aspect = width / height;
  // fill receives coord in device pixels: divide by the device height to get 0..1 on y.
  const device = height * dpi;

  stage.loop((t) => {
    // Source positions in the shader's units (y 0..1, x 0..aspect), animated from JavaScript.
    const ax = aspect * (0.5 + 0.3 * Math.sin(t * 0.7));
    const ay = 0.5 + 0.3 * Math.cos(t * 0.9);
    const bx = aspect * (0.5 + 0.35 * Math.cos(t * 0.5 + 1));
    const by = 0.5 + 0.3 * Math.sin(t * 0.6 + 2);
    const cx = aspect * (0.5 + 0.3 * Math.sin(t * 0.4 + 4));
    const cy = 0.5 + 0.35 * Math.sin(t * 0.8);
    const fill = cm.glsl`vec4 fill(vec2 coord, vec4 color) {
      vec2 p = coord / ${device};
      float v = sin(length(p - vec2(${ax}, ${ay})) * 40.0 - ${t} * 3.0)
              + sin(length(p - vec2(${bx}, ${by})) * 34.0 - ${t} * 2.0)
              + sin(length(p - vec2(${cx}, ${cy})) * 28.0 + ${t} * 2.5);
      vec3 rgb = 0.5 + 0.5 * cos(v * 0.9 + vec3(0.0, 2.1, 4.2));
      return vec4(rgb * 0.85, 1.0);
    }`;
    root.append(cm.rect, { x: 0, y: 0, width, height, fill });
    root.render();
  });

  return stage.dispose;
};

export default mount;
