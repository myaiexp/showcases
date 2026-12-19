// The chair-studio showcase's pure logic: proxy angle, scroll pose, projection, label placement, prices
import { describe, expect, it } from 'vitest';
import { CHAPTERS, HOME } from '../packages/motion/examples/chair-studio/data.ts';
import { DEG_PER_PX, angleOf, chapterAt, fitScale, foldTurn, formatPrice, lerpPose, placeLabel, poseAt, projectPoint, turnFor, zoomPose } from '../packages/motion/examples/chair-studio/logic.ts';

describe('proxy and angle', () => {
  it('adds the proxy to the resting turn', () => {
    expect(angleOf(30, 0)).toBe(30);
    expect(angleOf(30, 100)).toBeCloseTo(30 + 100 * DEG_PER_PX);
  });
  it('folding keeps the visible angle', () => {
    expect(foldTurn(30, -200) + 0 * DEG_PER_PX).toBeCloseTo(angleOf(30, -200));
  });
  it('turnFor lands on the asked angle with the proxy off centre', () => {
    expect(angleOf(turnFor(90, 120), 120)).toBeCloseTo(90);
  });
});

describe('scroll to camera pose', () => {
  const poses = CHAPTERS.map((c) => c.pose);
  it('sits on a chapter pose at its centre', () => {
    expect(poseAt(0, poses)).toEqual(poses[0]);
    expect(poseAt(1, poses)).toEqual(poses.at(-1));
    expect(poseAt(0.5, poses).pos[0]).toBeCloseTo(poses[2]!.pos[0]);
  });
  it('clamps and eases between neighbours', () => {
    expect(poseAt(-3, poses)).toEqual(poses[0]);
    expect(poseAt(9, poses)).toEqual(poses.at(-1));
    const mid = poseAt(0.125, poses);
    expect(mid.pos[0]).toBeCloseTo((poses[0]!.pos[0] + poses[1]!.pos[0]) / 2);
  });
  it('names the nearest chapter', () => {
    expect(chapterAt(0, 5)).toBe(0);
    expect(chapterAt(0.26, 5)).toBe(1);
    expect(chapterAt(1, 5)).toBe(4);
    expect(chapterAt(0.7, 1)).toBe(0);
  });
  it('lerps poses', () => {
    const p = lerpPose({ pos: [0, 0, 0], look: [0, 0, 0] }, { pos: [2, 4, 6], look: [1, 1, 1] }, 0.5);
    expect(p.pos).toEqual([1, 2, 3]);
    expect(p.look).toEqual([0.5, 0.5, 0.5]);
  });
});

describe('camera fit', () => {
  it('pulls back for a narrow canvas only', () => {
    expect(fitScale(1.6)).toBe(1);
    expect(fitScale(0.45)).toBeCloseTo(2);
    expect(fitScale(0.6)).toBeCloseTo(1.5);
    expect(fitScale(0)).toBe(1);
  });
  it('zooms along the sight line', () => {
    const z = zoomPose(HOME, 2);
    expect(z.look).toEqual(HOME.look);
    expect(z.pos[0]).toBeCloseTo(2 * HOME.pos[0] - HOME.look[0]);
  });
});

describe('projection', () => {
  // A camera at the origin looking down -z: the identity-like projection p' = (x, y, z, -z) with depth z.
  const m = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -1, -1, 0, 0, -0.2, 0];
  it('maps the view centre to the box centre', () => {
    const s = projectPoint(m, [0, 0, -4], 400, 200);
    expect(s.x).toBeCloseTo(200);
    expect(s.y).toBeCloseTo(100);
    expect(s.visible).toBe(true);
  });
  it('puts up above and right to the right', () => {
    const s = projectPoint(m, [1, 1, -4], 400, 200);
    expect(s.x).toBeGreaterThan(200);
    expect(s.y).toBeLessThan(100);
  });
  it('hides what is behind the camera', () => {
    expect(projectPoint(m, [0, 0, 4], 400, 200).visible).toBe(false);
  });
});

describe('label placement', () => {
  it('sits right of the anchor, then flips at the edge', () => {
    const a = placeLabel(100, 100, 400, 300, 120, 40);
    expect(a.flip).toBe(false);
    expect(a.x).toBe(122);
    const b = placeLabel(380, 100, 400, 300, 120, 40);
    expect(b.flip).toBe(true);
    expect(b.x).toBe(380 - 22 - 120);
  });
  it('stays inside the box', () => {
    expect(placeLabel(100, -50, 400, 300, 120, 40).y).toBe(8);
    expect(placeLabel(100, 999, 400, 300, 120, 40).y).toBe(300 - 8 - 40);
  });
});

describe('price', () => {
  it('formats with a thousands comma', () => {
    expect(formatPrice(640)).toBe('$640');
    expect(formatPrice(1234.4)).toBe('$1,234');
  });
});
