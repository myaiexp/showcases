// @vitest-environment happy-dom
// A-Frame examples read their GLB models as binary: what each <a-asset-item> asks for, who shares its URL, and what the cache keeps. Audio and video assets have a source to load
import { Cache } from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Example, FrameEntry } from '../packages/aframe/shared/frame.ts';
import { exampleSources } from './example-sources.ts';

let urls = 0;
beforeEach(() => {
  vi.resetModules();
  // Every blob: URL is a new one, as in a browser.
  vi.spyOn(URL, 'createObjectURL').mockImplementation(() => `blob:https://gallery.test/${++urls}`);
});
afterEach(() => {
  vi.restoreAllMocks();
  delete window.__aframeHost;
});

/** happy-dom has no canvas. This 2D context takes every call and draws nothing, for textures painted in code. */
function stubCanvas(): void {
  const context: unknown = new Proxy(() => context, { get: () => context, set: () => true });
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as never);
}

/** The example's markup, parsed but never attached, so nothing loads. */
async function markup(slug: string): Promise<Document> {
  let example: Example | undefined;
  window.__aframeHost = { start: (entry: FrameEntry) => void (example = entry.example) };
  await import(`../packages/aframe/examples/${slug}/main.ts`);
  if (!example) throw new Error(`${slug} did not start`);
  const { scene } = example;
  return new DOMParser().parseFromString(typeof scene === 'function' ? scene({ preview: true }) : scene, 'text/html');
}

const responseType = (item: Element): string =>
  item.getAttribute('response-type') ?? (/\.glb(?:[?#]|$)/.test(item.getAttribute('src') ?? '') ? 'arraybuffer' : 'text');

/** The URL a gltf-model value names: an asset's src for a selector, or what url() holds. */
function modelUrl(doc: Document, value: string): string | null {
  if (value.startsWith('#')) return doc.querySelector(value)?.getAttribute('src') ?? null;
  return /^url\((.*)\)$/.exec(value)?.[1] ?? value;
}

/**
 * three's FileLoader merges requests for one URL while the first is pending and answers them all with
 * the first one's response type. So a single text request for a model's URL can hand GLTFLoader a
 * string, even where the item the model names asks for an arraybuffer.
 */
describe('A-Frame examples never request a glTF model as text', () => {
  const slugs = exampleSources('aframe')
    .filter(([file, src]) => file.endsWith('/main.ts') && src.includes('<a-asset-item') && src.includes('gltf-model'))
    .map(([file]) => file.replace('/main.ts', ''));

  it('finds the examples', () => {
    expect(slugs.length).toBeGreaterThan(0);
  });

  it.each(slugs)('%s', async (slug) => {
    const doc = await markup(slug);
    const models = [
      ...[...doc.querySelectorAll('[gltf-model]')].map((el) => el.getAttribute('gltf-model')!),
      ...[...doc.querySelectorAll('a-gltf-model')].map((el) => el.getAttribute('src')!),
    ].map((value) => modelUrl(doc, value));
    expect(models.length).toBeGreaterThan(0);
    expect(models).not.toContain(null);
    const asText = [...doc.querySelectorAll('a-asset-item')]
      .filter((item) => models.includes(item.getAttribute('src')) && responseType(item) !== 'arraybuffer')
      .map((item) => `#${item.id}`);
    expect(asText, 'give the item response-type="arraybuffer", or a URL of its own').toEqual([]);
  });
});

/**
 * a-assets waits for media with autoplay or preload="auto" to load, and entities wait for a-assets. With no
 * source that wait ends only at the a-assets timeout, 3 s by default. run() cannot supply the source in time:
 * the host calls it once the scene has loaded.
 */
describe('A-Frame examples give the media their scene waits for a source', () => {
  /** These two show the wait itself. */
  const deliberate = ['assets-timeout #slow', 'loading-screen-colors #never'];
  const slugs = exampleSources('aframe')
    .filter(([file, src]) => file.endsWith('/main.ts') && src.includes('<a-assets') && /<(?:audio|video)\b/.test(src))
    .map(([file]) => file.replace('/main.ts', ''));

  it('holds the scene only where that is the point', async () => {
    stubCanvas();
    const held: string[] = [];
    for (const slug of slugs) {
      for (const el of (await markup(slug)).querySelectorAll('a-assets audio, a-assets video')) {
        const waits = el.hasAttribute('autoplay') || el.getAttribute('preload') === 'auto';
        if (waits && !el.hasAttribute('src') && !el.querySelector('source[src]')) held.push(`${slug} #${el.id}`);
      }
    }
    expect(held.sort(), 'drop autoplay and preload="auto", and call play() in run()').toEqual(deliberate);
  });
});

/** The example shows a cache hit, and three keeps no blob: URL in its Cache. */
describe('assets-file-loader-cache', () => {
  afterEach(() => {
    Cache.clear();
    Cache.enabled = false;
  });

  it('gives its model a URL that THREE.Cache keeps', async () => {
    const url = (await markup('assets-file-loader-cache')).querySelector('a-asset-item')!.getAttribute('src')!;
    const bytes = new ArrayBuffer(4);
    Cache.enabled = true;
    Cache.add(`file:${url}`, bytes);
    expect(Cache.get(`file:${url}`)).toBe(bytes);
  });
});
