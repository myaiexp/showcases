// A GLSL plasma on a Shader object, driven by a time uniform
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const PLASMA = `
precision mediump float;
uniform float time;
varying vec2 outTexCoord;

void main ()
{
    vec2 p = outTexCoord * 8.0;
    float v = sin(p.x + time) + sin(p.y * 1.3 + time * 1.2) + sin((p.x + p.y) * 0.8 + time * 0.7);
    v += sin(length(p - 4.0) * 1.5 - time * 2.0);
    vec3 col = 0.5 + 0.5 * cos(vec3(0.0, 2.1, 4.2) + v);
    gl_FragColor = vec4(col, 1.0);
}
`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    private seconds = 0;

    create() {
      this.add.shader(
        {
          name: 'plasma',
          fragmentSource: PLASMA,
          // Runs every time the shader is drawn.
          setupUniforms: (setUniform: (name: string, value: unknown) => void) => setUniform('time', this.seconds),
        },
        400,
        300,
        800,
        600,
      );
    }

    override update(_time: number, delta: number) {
      this.seconds += delta / 1000;
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('this.add.shader({ name, fragmentSource, setupUniforms }, x, y, width, height)');
  return stage.dispose;
};

export default mount;
