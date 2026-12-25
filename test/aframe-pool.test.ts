// @vitest-environment happy-dom
// The pool example's full view: every entity that is out stands in a place of its own
import { afterEach, expect, it } from 'vitest';
import type { Scene } from '../packages/aframe/shared/types.ts';
import { cardStage, loadExample } from './aframe-card-stage.ts';

afterEach(() => {
  delete window.__aframeHost;
});

/** The full view on a stand-in pool of six that, like pool.js, grows only while `dynamic` is on. */
async function mounted() {
  const example = await loadExample('pool-request-and-return');
  const data = { size: 6, dynamic: false };
  const free = Array.from({ length: data.size }, () => entity());
  const used: ReturnType<typeof entity>[] = [];
  function entity() {
    const el = { position: '', play: () => {}, setAttribute: (_: string, value: string) => void (el.position = value) };
    return el;
  }
  const pool = {
    data,
    requestEntity() {
      const el = free.shift() ?? (data.dynamic ? entity() : undefined);
      if (el) used.push(el);
      return el;
    },
    returnEntity(el: ReturnType<typeof entity>) {
      used.splice(used.indexOf(el), 1);
      free.push(el);
    },
  };
  const scene = { components: { pool__enemy: pool }, setAttribute: (_: string, key: 'dynamic', value: boolean) => void (data[key] = value) };
  const bar = document.createElement('div');
  // Attached, because a checkbox outside the document sends no change event.
  document.body.replaceChildren(bar);
  await example.run!({ ...cardStage(document.body).stage, scene: scene as unknown as Scene, preview: false, bar });
  const [request, giveBack] = [...bar.querySelectorAll('button')];
  return {
    request: () => request!.click(),
    giveBack: () => giveBack!.click(),
    dynamic: () => bar.querySelector<HTMLInputElement>('input[type=checkbox]')!.click(),
    places: () => used.map((el) => el.position),
  };
}

it('gives each entity its own place once dynamic lets the pool grow', async () => {
  const { request, dynamic, places } = await mounted();
  dynamic();
  for (let n = 0; n < 30; n++) request();
  expect(places()).toHaveLength(30);
  expect(new Set(places()).size).toBe(30);
});

it('keeps the places apart while entities come and go', async () => {
  const { request, giveBack, dynamic, places } = await mounted();
  dynamic();
  for (let n = 0; n < 8; n++) request();
  for (let n = 0; n < 40; n++) {
    giveBack();
    request();
    if (n % 5 === 0) request();
    expect(new Set(places()).size).toBe(places().length);
  }
});

it('uses one row while the pool keeps its size', async () => {
  const { request, giveBack, places } = await mounted();
  for (let n = 0; n < 7; n++) request();
  for (let n = 0; n < 10; n++) {
    giveBack();
    request();
    expect(places()).toHaveLength(6);
    expect(new Set(places().map((p) => p.split(' ')[2]))).toEqual(new Set(['-4']));
  }
});
