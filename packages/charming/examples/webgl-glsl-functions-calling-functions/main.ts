// Nested GLSL: a helper function interpolated into position, another into stroke
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// Helpers hold no ${...} of their own: their numbers arrive as arguments from the caller.
const curve = cm.glsl`vec2 curve(float u, float t) {
  float a = u * 6.2831853;
  float k = 3.0 + 2.0 * sin(t * 0.5);
  float r = 0.5 + 0.5 * cos(k * a + t);
  return vec2(cos(a), sin(a)) * r;
}`;

const palette = cm.glsl`vec3 palette(float u, float t) {
  return 0.55 + 0.45 * cos(6.2831853 * (u + t * 0.1 + vec3(0.0, 0.33, 0.67)));
}`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 440 });
  const { width, height } = stage;
  const renderer = stage.own(cm.webgl({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const count = stage.preview ? 700 : 3000;
  const u = Array.from({ length: count }, (_, i) => i / count);
  const scale = Math.min(width, height) * 0.45;

  stage.loop((t) => {
    root.append(cm.clear, { fill: 'black' });
    root.data(u).append(cm.circle, {
      position: cm.glsl`vec2 position(float u) {
        return ${curve}(u, ${t}) * ${scale} + vec2(${width / 2}, ${height / 2});
      }`,
      r: 12,
      count: cm.constant(24),
      stroke: cm.glsl`vec4 stroke(float u) {
        return vec4(${palette}(u, ${t}), 1.0);
      }`,
      strokeOpacity: stage.preview ? 0.25 : 0.12,
    });
    root.render();
  });

  return stage.dispose;
};

export default mount;
