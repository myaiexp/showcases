// @vitest-environment happy-dom
// The stand-ins for community components (event-set, snap, layout, template, proxy-event) on the real A-Frame
import { afterEach, describe, expect, it, vi } from 'vitest';
import { registerEventSet } from '../packages/aframe/shared/event-set.ts';
import { registerLayout, registerProxyEvent, registerTemplate } from '../packages/aframe/shared/gallery.ts';
import type { Entity } from '../packages/aframe/shared/types.ts';
import { registerSnap } from '../packages/aframe/shared/voxel.ts';
import { AFRAME, entitiesLoaded, entityScene } from './aframe-entities.ts';

registerEventSet(AFRAME);
registerSnap(AFRAME);
registerLayout(AFRAME);
registerTemplate(AFRAME);
registerProxyEvent(AFRAME);
// Something with two properties to set one of, as `material.src` does; material needs a real scene's systems.
AFRAME.registerComponent('paint', { schema: { src: { default: 'none' }, tint: { default: 'white' } } });

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

/** Attaches `markup` and returns its scene and a lookup by id. */
async function attached(markup: string) {
  const { scene, frame } = await entityScene(markup);
  return { scene, frame, byId: (id: string): Entity => scene.querySelector(`#${id}`)! };
}
const place = (el: Entity): number[] => el.object3D.position.toArray();
const size = (el: Entity): number[] => el.object3D.scale.toArray();

describe('event-set', () => {
  it('listens for the event its __id names when there is no _event', async () => {
    const { byId } = await attached('<a-entity id="a" event-set__mouseenter="scale: 2 2 2"></a-entity>');
    byId('a').emit('mouseleave');
    expect(size(byId('a'))).toEqual([1, 1, 1]);
    byId('a').emit('mouseenter');
    expect(size(byId('a'))).toEqual([2, 2, 2]);
  });

  it('listens for _event rather than its __id', async () => {
    const { byId } = await attached('<a-entity id="a" event-set__enter="_event: mouseenter; scale: 2 2 2"></a-entity>');
    byId('a').emit('enter');
    expect(size(byId('a'))).toEqual([1, 1, 1]);
    byId('a').emit('mouseenter');
    expect(size(byId('a'))).toEqual([2, 2, 2]);
  });

  it('keeps several instances on one entity apart', async () => {
    const { byId } = await attached('<a-entity id="a" event-set__over="scale: 2 2 2" event-set__out="scale: 3 3 3"></a-entity>');
    byId('a').emit('over');
    expect(size(byId('a'))).toEqual([2, 2, 2]);
    byId('a').emit('out');
    expect(size(byId('a'))).toEqual([3, 3, 3]);
  });

  it('sets one property of a component for a dotted key and leaves the others', async () => {
    const { byId } = await attached('<a-entity id="a" paint="src: #old; tint: red" event-set__click="paint.src: #new"></a-entity>');
    byId('a').emit('click');
    expect(byId('a').getAttribute('paint')).toEqual({ src: '#new', tint: 'red' });
  });

  it('sets the _target instead of its own entity', async () => {
    const { byId } = await attached('<a-entity id="a" event-set__click="_target: #b; scale: 2 2 2"></a-entity><a-entity id="b"></a-entity>');
    byId('a').emit('click');
    expect(size(byId('b'))).toEqual([2, 2, 2]);
    expect(size(byId('a'))).toEqual([1, 1, 1]);
  });

  it('waits _delay ms before it sets anything', async () => {
    const { byId } = await attached('<a-entity id="a" event-set__click="_delay: 300; scale: 2 2 2"></a-entity>');
    vi.useFakeTimers();
    byId('a').emit('click');
    vi.advanceTimersByTime(299);
    expect(size(byId('a'))).toEqual([1, 1, 1]);
    vi.advanceTimersByTime(1);
    expect(size(byId('a'))).toEqual([2, 2, 2]);
  });

  it('drops the old listener when _event changes', async () => {
    const { byId } = await attached('<a-entity id="a" event-set__x="_event: first; scale: 2 2 2"></a-entity>');
    byId('a').setAttribute('event-set__x', '_event', 'second');
    byId('a').emit('first');
    expect(size(byId('a'))).toEqual([1, 1, 1]);
    byId('a').emit('second');
    expect(size(byId('a'))).toEqual([2, 2, 2]);
  });

  it('stops listening and forgets a pending delay when removed', async () => {
    const { byId } = await attached('<a-entity id="a" event-set__click="_delay: 300; scale: 2 2 2"></a-entity>');
    vi.useFakeTimers();
    byId('a').emit('click');
    byId('a').removeAttribute('event-set__click');
    byId('a').emit('click');
    vi.advanceTimersByTime(1000);
    expect(size(byId('a'))).toEqual([1, 1, 1]);
  });
});

describe('snap', () => {
  it('moves to the nearest grid point, counted from the offset', async () => {
    const { byId } = await attached('<a-entity id="a" position="0.45 0.55 -0.6" snap="offset: 0.25 0.25 0.25; snap: 0.5 0.5 0.5"></a-entity>');
    expect(place(byId('a'))).toEqual([0.25, 0.75, -0.75]);
  });

  it('leaves an axis with zero spacing alone', async () => {
    const { byId } = await attached('<a-entity id="a" position="0.6 0.6 0.6" snap="offset: 0.1 0.1 0.1; snap: 0.5 0 0.5"></a-entity>');
    expect(place(byId('a'))).toEqual([0.6, 0.6, 0.6]);
    byId('a').setAttribute('position', '0.9 0.77 0.9');
    byId('a').setAttribute('snap', 'offset', '0 0.1 0');
    expect(place(byId('a'))).toEqual([1, 0.77, 1]);
  });

  it('pulls an entity that moved back onto the grid on the next frame', async () => {
    const { byId, frame } = await attached('<a-entity id="a" snap="snap: 0.5 0.5 0.5"></a-entity>');
    byId('a').object3D.position.set(0.7, 0.8, 1.3);
    frame(16);
    expect(place(byId('a'))).toEqual([0.5, 1, 1.5]);
  });
});

describe('layout', () => {
  const xs = (el: Entity): number[] => [...el.querySelectorAll('a-entity')].map((child) => child.object3D.position.x);

  it('spaces its child entities by the margin, skipping other elements', async () => {
    const { byId } = await attached('<a-entity id="row" layout="margin: 1.5"><a-entity></a-entity><p></p><a-entity></a-entity><a-entity></a-entity></a-entity>');
    expect(xs(byId('row'))).toEqual([0, 1.5, 3]);
  });

  it('lines them up again when the margin changes', async () => {
    const { byId } = await attached('<a-entity id="row" layout="margin: 1.5"><a-entity></a-entity><a-entity></a-entity></a-entity>');
    byId('row').setAttribute('layout', 'margin', 2);
    expect(xs(byId('row'))).toEqual([0, 2]);
  });

  it('places a child that arrives later', async () => {
    const { byId } = await attached('<a-entity id="row" layout="margin: 1.5"><a-entity></a-entity></a-entity>');
    byId('row').append(document.createElement('a-entity'));
    await entitiesLoaded(byId('row'));
    expect(xs(byId('row'))).toEqual([0, 1.5]);
  });
});

describe('template', () => {
  const script = (html: string): string => `<script id="link" type="text/html">${html}</script>`;

  it("fills every ${name} from the entity's data attributes, and an unknown one with nothing", async () => {
    const { scene, byId } = await attached(
      `${script('<a-entity class="link" title="${thumb} ${src} ${thumb}[${missing}]"></a-entity>')}
      <a-entity id="a" template="src: #link" data-thumb="#city-thumb" data-src="#city"></a-entity>
      <a-entity id="b" template="src: #link" data-thumb="#cubes-thumb" data-src="#cubes"></a-entity>`,
    );
    await entitiesLoaded(scene);
    const title = (id: string): string => byId(id).querySelector('.link')!.getAttribute('title');
    expect(title('a')).toBe('#city-thumb #city #city-thumb[]');
    expect(title('b')).toBe('#cubes-thumb #cubes #cubes-thumb[]');
  });

  it('stamps working entities, components and all', async () => {
    const { scene, byId } = await attached(
      `${script('<a-entity class="link" event-set__click="_target: #sky; paint.src: ${src}"></a-entity>')}
      <a-entity id="sky" paint></a-entity><a-entity id="a" template="src: #link" data-src="#cubes"></a-entity>`,
    );
    await entitiesLoaded(scene);
    byId('a').querySelector('.link')!.emit('click');
    expect(byId('sky').getAttribute('paint').src).toBe('#cubes');
  });
});

describe('proxy-event', () => {
  /** Two entities, the first forwarding with `config`, and what the second and the scene hear. */
  async function forwarding(config: string) {
    const { scene, byId } = await attached(`<a-entity id="a" proxy-event="${config}"></a-entity><a-entity id="b"></a-entity>`);
    const heard: string[] = [];
    for (const type of ['click', 'fade']) {
      byId('b').addEventListener(type, () => heard.push(`b ${type}`));
      scene.addEventListener(type, (e: Event) => heard.push(`scene ${type} from ${(e.target as Entity).id}`));
    }
    return { a: byId('a'), heard };
  }

  it('re-emits the event on the other entity under its `as` name, without bubbling', async () => {
    const { a, heard } = await forwarding('event: click; to: #b; as: fade');
    a.emit('click', undefined, false);
    expect(heard).toEqual(['b fade']);
  });

  it('keeps the name without `as`', async () => {
    const { a, heard } = await forwarding('event: click; to: #b');
    a.emit('click', undefined, false);
    expect(heard).toEqual(['b click']);
  });

  it('stops forwarding when removed', async () => {
    const { a, heard } = await forwarding('event: click; to: #b; as: fade');
    a.removeAttribute('proxy-event');
    a.emit('click', undefined, false);
    expect(heard).toEqual([]);
  });
});
