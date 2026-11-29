// GLSL uniforms: speed, size and time are interpolated numbers that change without recompiling
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420, hint: 'Drag the sliders: the numbers change, the program count does not.' });
  const { width, height } = stage;
  const renderer = stage.own(cm.webgl({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  let speed = 1;
  let spread = 0.6;
  slider(stage, 'speed', 0, 4, 0.1, speed, (v) => (speed = v));
  slider(stage, 'spread', 0.1, 1, 0.05, spread, (v) => (spread = v));

  const count = stage.preview ? 400 : 1200;
  const u = Array.from({ length: count }, (_, i) => i / count);
  const scale = Math.min(width, height) * 0.45;
  let time = 0;
  let last = 0;

  stage.loop((t) => {
    time += (t - last) * speed;
    last = t;
    // The same source every frame; only the uniforms (time, spread, scale) differ.
    root.append(cm.clear, { fill: 'black' });
    root.data(u).append(cm.circle, {
      position: cm.glsl`vec2 position(float u) {
        float a = u * 6.2831853 * 3.0;
        float r = ${scale} * (0.35 + ${spread} * 0.5 * sin(u * 25.0 + ${time}));
        return vec2(cos(a), sin(a)) * r + vec2(${width / 2}, ${height / 2});
      }`,
      r: 3,
      fill: '#ffb86b',
      fillOpacity: 0.5,
    });
    root.render();
    // The renderer keeps every compiled program in a map keyed by shader source.
    const programs = (renderer as unknown as { _circle: Map<string, unknown> })._circle.size;
    stage.say(`time ${time.toFixed(1)} · programs compiled: ${programs}`);
  });

  return stage.dispose;
};

export default mount;
