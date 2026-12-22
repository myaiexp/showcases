// The generated A-Frame GLB props are valid and use the PBR features they are there to show
import { expect, it } from 'vitest';
import { lanternGlb, toyGlb, treeGlb } from '../packages/aframe/shared/gltf/props.ts';
import { describeGlbs, type Json, parseGlb } from './glb-suite.ts';

describeGlbs([
  ['toy', toyGlb],
  ['tree', treeGlb],
  ['lantern', lanternGlb],
]);

it('the props use PBR factors and an emissive colour', () => {
  for (const make of [toyGlb, treeGlb, lanternGlb]) {
    const { json } = parseGlb(make());
    for (const m of json.materials) {
      expect(m.pbrMetallicRoughness.baseColorFactor).toHaveLength(4);
      expect(m.pbrMetallicRoughness.metallicFactor).toBeDefined();
      expect(m.pbrMetallicRoughness.roughnessFactor).toBeDefined();
    }
  }
  expect(parseGlb(lanternGlb()).json.materials.some((m: Json) => m.emissiveFactor)).toBe(true);
  expect(parseGlb(treeGlb()).json.materials.some((m: Json) => m.emissiveFactor)).toBe(true);
});
