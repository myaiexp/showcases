// Custom Slice Shader: setCustomSliceShader swaps in your own GLSL fragment shader for slices
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

// The slice vertex shader hands over texPos; `volume` holds the colormapped background.
const posterize = (bands: number): string => `#version 300 es
precision highp int;
precision highp float;
uniform highp sampler3D volume;
uniform float opacity;
in vec3 texPos;
out vec4 color;
void main() {
  vec4 background = texture(volume, texPos);
  float grey = dot(background.rgb, vec3(0.299, 0.587, 0.114));
  float band = floor(grey * ${bands.toFixed(1)}) / ${(bands - 1).toFixed(1)};
  color = vec4(vec3(band * 1.1, band, band * 0.8), opacity);
}`;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The shader source is rebuilt with the chosen number of bands.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  // Cards leave out the 3D tile, the slow part of a multiplanar draw.
  const nv = stage.own(
    new Niivue({
      ...stage.options,
      multiplanarShowRender: stage.preview ? SHOW_RENDER.NEVER : SHOW_RENDER.AUTO,
    }),
  );
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);

  const apply = (bands: number): void => {
    nv.setCustomSliceShader(posterize(bands));
    stage.say(`setCustomSliceShader: posterize into ${bands} bands`);
  };
  stage.slider('Bands', { min: 2, max: 12, step: 1, value: 5, onInput: apply });
  stage.button('Default shader', { onClick: () => { nv.setCustomSliceShader(''); stage.say("setCustomSliceShader('')"); } });
  apply(5);
  stage.every(1500, (i) => {
    if (stage.preview) apply(3 + (i % 6));
  });

  return stage.dispose;
};

export default mount;
