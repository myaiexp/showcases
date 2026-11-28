// Textures the shaders need: the noise image, a blank image, and processed logos
import {
  emptyPixel,
  getShaderNoiseTexture,
  toProcessedGemSmoke,
  toProcessedHeatmap,
  toProcessedLiquidMetal,
} from '@paper-design/shaders';
import { loadImage, logoUrl, type LogoName } from './images.ts';
import type { Stage } from './stage.ts';

let noise: HTMLImageElement | undefined;

/**
 * getShaderNoiseTexture() returns a fresh <img> that has not decoded yet, and ShaderMount throws
 * on such an image. Await this once per mount; `noiseTexture()` (used by every kit uniformsOf)
 * then hands out the decoded one.
 */
export async function loadNoise(): Promise<void> {
  noise ??= await loadImage(getShaderNoiseTexture()!.src);
}
export function noiseTexture(): HTMLImageElement {
  if (!noise) throw new Error('Paper Shaders kit: await loadNoise() before building uniforms');
  return noise;
}

/** The decoded 1px image the React wrappers use while no image is set (`u_isImage` false). */
export const loadBlank = (): Promise<HTMLImageElement> => loadImage(emptyPixel);

async function blackened(url: string): Promise<string> {
  const img = await loadImage(url);
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const g = c.getContext('2d')!;
  g.drawImage(img, 0, 0);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = '#000';
  g.fillRect(0, 0, c.width, c.height);
  return c.toDataURL('image/png');
}

const PROCESSORS = {
  'liquid-metal': async (url: string) => (await toProcessedLiquidMetal(url)).pngBlob,
  'gem-smoke': async (url: string) => (await toProcessedGemSmoke(url)).pngBlob,
  // The heatmap reads luma over white, so the shape must be dark: the white logo is painted black first.
  heatmap: async (url: string) => (await toProcessedHeatmap(await blackened(url))).blob,
};
export type Processor = keyof typeof PROCESSORS;

/** A logo run through the shader's own toProcessed…() step, loaded as an <img>. Revoked on dispose. */
export async function processedLogo(stage: Stage, shader: Processor, logo: LogoName): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(await PROCESSORS[shader](logoUrl(logo)));
  stage.onDispose(() => URL.revokeObjectURL(url));
  return loadImage(url);
}
