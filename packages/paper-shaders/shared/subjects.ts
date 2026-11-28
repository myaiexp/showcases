// Fixed shader looks for the Sizing examples, whose subject is sizing
import { DotGridShapes, getShaderColorFromString, getShaderNoiseTexture } from '@paper-design/shaders';
import { loadImage } from './images.ts';

/** The smoke ring's default preset, minus sizing: a white ring that shows where the object box is. */
export async function ringLook() {
  return {
    u_colorBack: getShaderColorFromString('#000000'),
    u_colors: [getShaderColorFromString('#ffffff')],
    u_colorsCount: 1,
    u_noiseScale: 3,
    u_noiseIterations: 8,
    u_radius: 0.25,
    u_thickness: 0.65,
    u_innerShape: 0.7,
    u_noiseTexture: await loadImage(getShaderNoiseTexture()!.src),
  };
}

/** A dot grid of triangles, minus sizing: a pattern whose scale and angle read at a glance. */
export function dotsLook() {
  return {
    u_colorBack: getShaderColorFromString('#0d1117'),
    u_colorFill: getShaderColorFromString('#7ee0ff'),
    u_colorStroke: getShaderColorFromString('#ffffff'),
    u_dotSize: 7,
    u_gapX: 26,
    u_gapY: 26,
    u_strokeWidth: 0,
    u_sizeRange: 0,
    u_opacityRange: 0,
    u_shape: DotGridShapes.triangle,
  };
}
