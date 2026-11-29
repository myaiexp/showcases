// The bundled animations (dotlottie-web's fixtures), loaded without fetching
//
// JSON files come back as the Lottie JSON string the player's `data` option takes. Each .lottie
// fixture is kept unpacked under assets/lottie/<name>/ (manifest.json, a/, t/, s/ …: Vite has no
// asset type for .lottie, and the parts stay readable) and is zipped back into a .lottie
// ArrayBuffer on request, entry for entry. Everything is a lazy chunk of the app bundle, so a
// card never requests a URL. Provenance and licence: assets/README.md.
import { zipDotLottie } from './zip.ts';

const json = import.meta.glob<string>('./assets/*.json', { query: '?raw', import: 'default' });
const parts = import.meta.glob<string>('./assets/lottie/**/*.json', { query: '?raw', import: 'default' });

export type JsonAsset =
  | 'a-mountain' | 'bezier-path' | 'cat-loader' | 'celebrate' | 'confetti2' | 'dancing-star'
  | 'day-to-night' | 'dodecahedron' | 'dragon' | 'geometric' | 'gradient-infinite' | 'growup'
  | 'hamster' | 'hourglass' | 'isometric' | 'lolo-boss' | 'lolo-walk' | 'morphing-anim'
  | 'open-envelope' | 'ripple-loading' | 'snail' | 'swinging' | 'test' | 'text' | 'text2'
  | 'walker' | 'water-filling' | 'waves' | 'yarn-loading';

export type LottieAsset =
  | 'exploding-pigeon' | 'hover' | 'layout-example' | 'multi-themes' | 'shapes-sm'
  | 'smiley-slider' | 'star-rating' | 'test' | 'toggle';

/** A bundled Lottie JSON animation, as the string `new DotLottie({ data })` accepts. */
export async function lottieJson(name: JsonAsset): Promise<string> {
  const load = json[`./assets/${name}.json`];
  if (!load) throw new Error(`no bundled animation ${name}.json`);
  return load();
}

/** A bundled .lottie file, as the ArrayBuffer `new DotLottie({ data })` accepts. */
export async function dotLottieFile(name: LottieAsset): Promise<ArrayBuffer> {
  const dir = `./assets/lottie/${name}/`;
  const paths = Object.keys(parts).filter((p) => p.startsWith(dir));
  if (!paths.includes(`${dir}manifest.json`)) throw new Error(`no bundled animation ${name}.lottie`);
  // manifest.json first, as the tools that wrote these files put it.
  paths.sort((a, b) => Number(b.endsWith('/manifest.json')) - Number(a.endsWith('/manifest.json')));
  const files: Record<string, string> = {};
  for (const p of paths) files[p.slice(dir.length)] = await parts[p]!();
  return zipDotLottie(files);
}
