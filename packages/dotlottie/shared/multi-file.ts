// Builds a multi-animation .lottie in the page from bundled JSON animations (scaffolding)
import { lottieJson, type JsonAsset } from './assets.ts';
import { zipDotLottie } from './zip.ts';

/** A dotLottie 2.0 archive holding each named animation under a/<name>.json, listed in the manifest. */
export async function multiFile(names: readonly JsonAsset[]): Promise<ArrayBuffer> {
  const files: Record<string, string | object> = {
    'manifest.json': { version: '2', generator: 'showcases', animations: names.map((id) => ({ id })) },
  };
  for (const id of names) files[`a/${id}.json`] = await lottieJson(id);
  return zipDotLottie(files);
}
