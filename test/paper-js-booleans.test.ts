// Paper.js booleans that come back empty for overlapping shapes: the studio and the helper try again
import paper from 'paper';
import { beforeEach, expect, it } from 'vitest';
import { createDoc, type BoolOp } from '../packages/paper-js/examples/bezier-studio/doc.ts';
import { applyBoolean } from '../packages/paper-js/examples/bezier-studio/ops.ts';
import { combine } from '../packages/paper-js/shared/combine.ts';
import { areaOf } from '../packages/paper-js/shared/split.ts';

type Row = [x: number, y: number, inX: number, inY: number, outX: number, outY: number];
/** The snowflake's wedge and a lasso over its edge: Paper.js 0.17 returns an empty path from every operation. Rounding any of it hides that. */
const WEDGE: Row[] = [
  [0, 0, 0, 0, 0, 0],
  [241.4814565722671, -64.70476127563019, 0, 0, 11.35805790364388, 42.388849171708294],
  [241.4814565722671, 64.70476127563019, 11.358057903643873, -42.388849171708294, 0, 0],
];
const LASSO: Row[] = [
  [244.06670776707003, -61.40259397554224, 0, 0, 5.7844162201018605, 0.18204334523839805],
  [261.4199564273756, -60.85646393982704, -5.452793015091288, -1.9389840436410566, 23.802741064518727, 8.464127464821601],
  [262.8102510836777, -8.835866598855556, 23.227272532260088, -9.888685284279877, -23.682222401679866, 10.082373805933385],
  [229.775777217313, -50.819966568440954, -17.091234407954545, 21.079726350491153, 3.5993988550413007, -4.439371731700589],
  [245.093105125791, -58.52403738543215, -5.105775969492669, 2.5680236056637327, 0, 0],
];
/** The areas Paper.js gives for the same lasso drawn the other way round, which add up. */
const AREA = { unite: 17840, subtract: 15479, intersect: 883, exclude: 16956, divide: 16362 };
const OPS = Object.keys(AREA) as BoolOp[];

const shape = (rows: Row[]): paper.Path =>
  new paper.Path({
    segments: rows.map(([x, y, inX, inY, outX, outY]) => new paper.Segment([x, y], [inX, inY], [outX, outY])),
    closed: true,
    insert: false,
  });
const scope = new paper.PaperScope();
beforeEach(() => void scope.setup(new paper.Size(480, 360)));

it.each(OPS)('combine finds the %s of shapes whose first try is empty', (op) => {
  const [a, b] = [shape(WEDGE), shape(LASSO)];
  expect(a[op](b, { insert: false }).isEmpty()).toBe(true);
  expect(areaOf(combine(op, a, b))).toBeCloseTo(AREA[op], -1);
});

it('combine leaves its operands as they were', () => {
  const [a, b] = [shape(WEDGE), shape(LASSO)];
  const before = [a.pathData, b.pathData];
  combine('unite', a, b);
  expect([a.pathData, b.pathData]).toEqual(before);
});

it('combine reports nothing when there is nothing', () => {
  const at = (x: number) => new paper.Path.Circle({ center: [x, 50], radius: 20, insert: false });
  expect(combine('intersect', at(50), at(200)).isEmpty()).toBe(true);
});

it.each(OPS)('the studio applies %s to such shapes', (op) => {
  const doc = createDoc(scope, false);
  const [a, b] = [shape(WEDGE), shape(LASSO)];
  doc.art.addChildren([a, b]);
  expect(applyBoolean(doc, op, a, b)).toBe(true);
  expect(doc.message).not.toMatch(/overlap|Nothing/);
});
