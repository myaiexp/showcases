// @vitest-environment happy-dom
// Changing a sound's poolSize or positional rebuilds its pool, on A-Frame's real sound component
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { rebuildSound } from '../packages/aframe/shared/audio.ts';
import AFRAME from '../packages/aframe/shared/boot.ts';
import type { Entity } from '../packages/aframe/shared/types.ts';

interface PoolSound {
  isPlaying: boolean;
  panner?: { refDistance: number };
}

/** Loads that have been asked for and not yet answered. */
let pending: (() => void)[] = [];
let started = 0;

/** An audio node with every method and parameter three's audio classes touch. */
function audioNode(): object {
  const param = () => ({ value: 0, setValueAtTime() {}, setTargetAtTime() {}, linearRampToValueAtTime() {} });
  return { gain: param(), detune: param(), playbackRate: param(), connect() {}, disconnect() {}, stop() {}, start: () => void started++ };
}

const context = {
  currentTime: 0,
  destination: {},
  listener: {},
  createGain: audioNode,
  createPanner: audioNode,
  createBufferSource: audioNode,
};

/** A loaded, playing entity with the sound component, outside any scene (a scene needs WebGL). */
function soundEntity(sound: string): Entity {
  const el = document.createElement('a-entity') as unknown as Entity;
  Object.assign(el, { sceneEl: { addEventListener() {}, getAttribute: () => null }, hasLoaded: true, isPlaying: true });
  el.setAttribute('sound', sound);
  return el;
}

const pool = (el: Entity): PoolSound[] => el.getObject3D('sound')!.children as unknown as PoolSound[];
const playing = (el: Entity): number => pool(el).filter((s) => s.isPlaying).length;
const play = (el: Entity): void => (el.components['sound'] as unknown as { playSound(): void }).playSound();
const finishLoads = (): void => pending.splice(0).forEach((done) => done());

beforeEach(() => {
  pending = [];
  started = 0;
  AFRAME.THREE.AudioContext.setContext(context as unknown as AudioContext);
  vi.spyOn(AFRAME.THREE.AudioLoader.prototype, 'load').mockImplementation((_url, onLoad) => {
    pending.push(() => onLoad({ duration: 1 } as AudioBuffer));
  });
});
afterEach(() => vi.restoreAllMocks());

describe('rebuildSound', () => {
  it('is needed: setting poolSize alone leaves the pool as it was', () => {
    const el = soundEntity('src: chime.wav; poolSize: 1');
    el.setAttribute('sound', 'poolSize', 3);
    expect(pool(el)).toHaveLength(1);
  });

  it('makes a larger poolSize let sounds overlap', () => {
    const el = soundEntity('src: chime.wav; poolSize: 1');
    finishLoads();
    rebuildSound(el, { poolSize: 3 });
    finishLoads();
    play(el);
    play(el);
    play(el);
    expect(playing(el)).toBe(3);
  });

  it('switches between positional and plain audio, keeping the other properties', () => {
    const el = soundEntity('src: river.wav; loop: true; refDistance: 4');
    expect(pool(el)[0]!.panner).toBeDefined();
    rebuildSound(el, { positional: false });
    expect(pool(el)[0]!.panner).toBeUndefined();
    rebuildSound(el, { positional: true });
    expect(pool(el)[0]!.panner!.refDistance).toBe(4);
    expect(el.getAttribute('sound')).toMatchObject({ src: 'river.wav', loop: true, positional: true });
  });

  it('keeps an autoplaying sound playing', () => {
    const el = soundEntity('src: river.wav; autoplay: true; loop: true');
    finishLoads();
    rebuildSound(el, { positional: false });
    finishLoads();
    expect(playing(el)).toBe(1);
  });

  it('survives changes made faster than the sound loads', () => {
    const el = soundEntity('src: river.wav; autoplay: true; loop: true');
    rebuildSound(el, { positional: false });
    rebuildSound(el, { positional: true });
    expect(finishLoads).not.toThrow();
    expect(started).toBe(1);
    expect(playing(el)).toBe(1);
  });
});
