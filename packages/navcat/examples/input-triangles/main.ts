// Step 0: input triangles as flat arrays, and the BuildContext
import { BuildContext } from 'navcat';
import { getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { wireframe } from '../../shared/g-props.ts';
import { courtyard } from '../../shared/levels.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { camera: [0, 29.5, 21.2], spin: 0.08 });
  const level = courtyard();
  stage.add(level.group);

  // The input: a flat array of vertex positions [x1, y1, z1, x2, ...] and a flat array of
  // triangle vertex indices, in the OpenGL convention (counter-clockwise winding).
  const [positions, indices] = getPositionsAndIndices(level.meshes);

  // A build context captures the diagnostic messages and timings of the steps that follow.
  const buildContext = BuildContext.create();
  BuildContext.info(buildContext, `input: ${indices.length / 3} triangles`);

  stage.add(wireframe(positions, indices));
  stage.say(`${positions.length / 3} vertices, ${indices.length / 3} triangles; ${buildContext.logs.length} log line so far`);

  const levelToggle = stage.toggle('Show the level', { checked: true, onChange: (on) => (level.group.visible = on) });
  // on a card the clay level blinks off and on, so the wireframe stands alone half the time
  if (!levelToggle) stage.every(2200, (i) => (level.group.visible = i % 2 === 1));
  return stage.dispose;
};

export default mount;
