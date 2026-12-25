// @vitest-environment happy-dom
// The tock types against the real a-scene: systems get the camera, components do not
import type * as THREE from 'three';
import { expect, expectTypeOf, it } from 'vitest';
import type { ComponentHandlers, Data, SystemHandlers } from '../packages/aframe/shared/types.ts';
import { AFRAME } from './aframe-entities.ts';

type Tock = (time: number, timeDelta: number, camera?: unknown) => void;

it('passes the camera to a system and leaves it out for a component, as the types say', () => {
  const calls: Record<string, unknown[]> = {};
  const component = { el: { isPlaying: true }, isPlaying: true, tock: (...args: unknown[]) => void (calls.component = args) };
  const system = { tock: (...args: unknown[]) => void (calls.system = args) };
  const { prototype } = (AFRAME as unknown as { AScene: { prototype: { tock: Tock } } }).AScene;
  const scene = Object.assign(Object.create(prototype) as { tock: Tock }, {
    componentOrder: ['probe'],
    behaviors: { probe: { tock: { inUse: false, array: [component], markedForRemoval: [] } } },
    systemNames: ['probe'],
    systems: { probe: system },
  });
  const camera = {};
  scene.tock(1000, 16, camera);
  expect(calls.system).toEqual([1000, 16, camera]);
  expect(calls.component).toEqual([1000, 16]);

  // tsc checks these two; at run time they do nothing.
  expectTypeOf<NonNullable<SystemHandlers['tock']>>().parameter(2).toEqualTypeOf<THREE.Camera>();
  expectTypeOf<NonNullable<ComponentHandlers<Data>['tock']>>().parameter(2).toEqualTypeOf<THREE.Camera | undefined>();
});
