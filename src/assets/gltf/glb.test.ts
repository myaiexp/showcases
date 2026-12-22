// Models built with Glb and the geo shapes: static, skinned, morphing and animated
import { expect, it } from 'vitest';
import { describeGlbs, parseGlb, readAccessor } from '../../../test/glb-suite.ts';
import { blendByY, box, ellipsoid, finish, lathe, merge, mergePrims, rigid, sampleProfile, skinned, sphere, staticPrim } from './geo.ts';
import { Glb, translationIbm } from './glb.ts';

function shapes(): ArrayBuffer {
  const g = new Glb();
  const glass = g.addMaterial({ name: 'glass', baseColor: [1, 1, 1, 0.5], emissive: [1, 0, 0], doubleSided: true });
  const solid = g.addMaterial({ name: 'solid', baseColor: [1, 0, 0] });
  const cone = lathe(sampleProfile([[0, 0], [0, 1], [1, 0]], 0.25), { seg: 7 });
  const primitives = [
    staticPrim(merge(box([2, 0, 0], [1, 2, 3]), cone), glass),
    mergePrims([staticPrim(sphere(1, 9, 5), solid), staticPrim(ellipsoid([3, 0, 0], [1, 2, 1]), solid)]),
  ];
  const child = g.addNode({ name: 'child', mesh: g.addMesh({ name: 'shapes', primitives }) });
  const root = g.addNode({ name: 'root' });
  g.addChild(root, child);
  return g.build([root]);
}

function arm(): ArrayBuffer {
  const g = new Glb();
  const skin = g.addMaterial({ name: 'skin', baseColor: [1, 1, 1] });
  const tube = lathe(sampleProfile([[0, 0], [0, 0.2], [2, 0.2], [2, 0]], 0.25));
  const mesh = mergePrims([skinned(tube, blendByY([[2, 1], [1.5, 1], [0.5, 0], [0, 0]]), skin), skinned(sphere(0.1, 6, 4), rigid(1), skin)]);
  const tip = g.addNode({ name: 'tip', translation: [0, 1, 0] });
  const base = g.addNode({ name: 'base', children: [tip] });
  const joints = g.addSkin({ name: 'arm', joints: [base, tip], inverseBindMatrices: translationIbm([[0, 0, 0], [0, 1, 0]]), skeleton: base });
  const body = g.addNode({ name: 'body', mesh: g.addMesh({ name: 'arm', primitives: [mesh] }), skin: joints });
  const times = new Float32Array([0, 1, 2]);
  const bend = [0, 0, Math.SQRT1_2, Math.SQRT1_2];
  g.addAnimation({
    name: 'wave',
    channels: [
      { node: tip, path: 'rotation', times, values: new Float32Array([0, 0, 0, 1, ...bend, 0, 0, 0, 1]) },
      { node: tip, path: 'translation', times, values: new Float32Array([0, 1, 0, 0, 1.2, 0, 0, 1, 0]) },
    ],
  });
  return g.build([base, body]);
}

function morph(): ArrayBuffer {
  const g = new Glb();
  const ball = finish(sphere(1, 8, 6));
  const primitive = {
    ...staticPrim(ball, g.addMaterial({ name: 'ball', baseColor: [0, 1, 0] })),
    targets: [{ POSITION: new Float32Array(ball.positions), NORMAL: new Float32Array(ball.normals.length) }],
  };
  const node = g.addNode({ name: 'ball', mesh: g.addMesh({ name: 'ball', primitives: [primitive], weights: [0], targetNames: ['grow'] }) });
  g.addAnimation({ name: 'pulse', channels: [{ node, path: 'weights', times: new Float32Array([0, 1, 2]), values: new Float32Array([0, 1, 0]) }] });
  return g.build([node]);
}

describeGlbs([
  ['shapes', shapes],
  ['arm', arm],
  ['morph', morph],
]);

it('writes translucent, emissive and double-sided materials', () => {
  const [glass, solid] = parseGlb(shapes()).json.materials;
  expect(glass).toMatchObject({ alphaMode: 'BLEND', emissiveFactor: [1, 0, 0], doubleSided: true });
  expect(Object.keys(solid)).toEqual(['name', 'pbrMetallicRoughness']);
});

it('keeps the node tree, and one time accessor for channels that share their times', () => {
  const { json } = parseGlb(arm());
  expect(json.nodes[json.scenes[0].nodes[0]].children.map((i: number) => json.nodes[i].name)).toEqual(['tip']);
  const [a, b] = json.animations[0].samplers;
  expect(a.input).toBe(b.input);
});

it('blends a bend between two joints and leaves the ends rigid', () => {
  const { json, bin } = parseGlb(arm());
  const { attributes } = json.meshes[0].primitives[0];
  const y = readAccessor(json, bin, attributes.POSITION).filter((_, i) => i % 3 === 1);
  const weights = readAccessor(json, bin, attributes.WEIGHTS_0);
  y.slice(0, 20).forEach((h, i) => h < 0.5 && expect(weights[i * 4]).toBeCloseTo(1, 5));
  const middle = y.findIndex((h) => Math.abs(h - 1) < 1e-6);
  expect([weights[middle * 4], weights[middle * 4 + 1]]).toEqual([0.5, 0.5]);
});

it('refuses data that is not a whole number of elements', () => {
  expect(() => new Glb().accessor(new Float32Array(4), 'VEC3')).toThrow('not a multiple of 3');
});
