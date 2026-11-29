// Ten thousand GPU circles: position, radius and colour are GLSL functions of one number
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 520 });
  const { width, height } = stage;
  const scale = Math.min(width, height) * 0.4;
  let count = stage.preview ? 2500 : 10000;

  // Each datum is an angle. The GPU turns it into a circle on a wobbling ring.
  let theta = Array.from({ length: count }, (_, i) => (i / count) * Math.PI * 2);
  slider(stage, 'circles', 1000, 20000, 1000, count, (n) => {
    count = n;
    theta = Array.from({ length: count }, (_, i) => (i / count) * Math.PI * 2);
    stage.say(`${count.toLocaleString('en')} circles, one draw call per frame`);
  });

  const renderer = stage.own(cm.webgl({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  stage.loop((t) => {
    const time = t * 1.2;
    root.append(cm.clear, { fill: 'black' });
    // ${time} becomes a uniform, so the shader compiles once and only the number changes.
    root.data(theta).append(cm.circle, {
      position: cm.glsl`vec2 position(float theta) {
        vec2 xy = vec2(cos(theta), sin(theta)) * (0.6 + 0.2 * cos(theta * 6.0 + cos(theta * 8.0 + ${time})));
        return xy * ${scale} + vec2(${width / 2}, ${height / 2});
      }`,
      r: cm.glsl`float r(float theta) {
        return (0.2 + 0.12 * cos(theta * 9.0 - ${time} * 2.0)) * ${scale};
      }`,
      stroke: cm.glsl`vec4 stroke(float theta) {
        float th = 8.0 * theta + ${time} * 2.0;
        vec3 rgb = 0.6 + 0.4 * vec3(cos(th), cos(th - ${Math.PI} / 3.0), cos(th - ${Math.PI} * 2.0 / 3.0));
        return vec4(rgb, 1.0);
      }`,
      strokeOpacity: (0.15 * 2000) / count,
    });
    root.render();
  });

  stage.say(`${count.toLocaleString('en')} circles, one draw call per frame`);
  return stage.dispose;
};

export default mount;
