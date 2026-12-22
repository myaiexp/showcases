// The generated Zephyr3D GLB models are valid and internally consistent
import { describe, expect, it } from 'vitest';
import { blobGlb, BLOB_TARGETS } from '../packages/zephyr3d/shared/gltf/blob.ts';
import { FIGURE_ANIMATIONS, FIGURE_JOINTS, figureGlb } from '../packages/zephyr3d/shared/gltf/figure.ts';
import { TENTACLE_JOINTS, tentacleGlb } from '../packages/zephyr3d/shared/gltf/tentacle.ts';
import { describeGlbs, type Json, parseGlb, readAccessor } from './glb-suite.ts';

describeGlbs([
  ['figure', figureGlb],
  ['tentacle', tentacleGlb],
  ['blob', blobGlb],
]);

describe('model specifics', () => {
  it('the figure has the Mixamo joints, the five clips and stands on y = 0, about 1.7 tall', () => {
    const { json, bin } = parseGlb(figureGlb());
    const names = json.skins[0].joints.map((j: number) => json.nodes[j].name);
    expect(names).toEqual(FIGURE_JOINTS);
    expect(names).toHaveLength(22);
    expect(json.animations.map((a: Json) => a.name)).toEqual([...FIGURE_ANIMATIONS]);
    for (const required of ['Hips', 'Spine2', 'Neck', 'Head', 'LeftArm', 'RightForeArm', 'LeftHand', 'LeftUpLeg', 'RightLeg', 'LeftFoot', 'RightToeBase']) {
      expect(names).toContain(`mixamorig:${required}`);
    }
    const ys = json.meshes[0].primitives.flatMap((p: Json) => readAccessor(json, bin, p.attributes.POSITION).filter((_, i) => i % 3 === 1));
    expect(Math.min(...ys)).toBeCloseTo(0, 2);
    expect(Math.max(...ys)).toBeGreaterThan(1.65);
    expect(Math.max(...ys)).toBeLessThan(1.8);
  });

  it('the tentacle has the chain Bone0..Bone7 and sway and curl clips', () => {
    const { json } = parseGlb(tentacleGlb());
    expect(json.skins[0].joints.map((j: number) => json.nodes[j].name)).toEqual(TENTACLE_JOINTS);
    expect(json.animations.map((a: Json) => a.name)).toEqual(['sway', 'curl']);
  });

  it('the blob names its morph targets and animates their weights', () => {
    const { json } = parseGlb(blobGlb());
    expect(json.meshes[0].extras.targetNames).toEqual([...BLOB_TARGETS]);
    expect(BLOB_TARGETS.length).toBeGreaterThanOrEqual(3);
    expect(json.animations[0].name).toBe('pulse');
    expect(json.animations[0].channels[0].target.path).toBe('weights');
  });
});
