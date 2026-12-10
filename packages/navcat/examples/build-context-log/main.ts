// The BuildContext timings and logs of a generated navmesh, as a bar chart
import { BuildContext } from 'navcat';
import { generateSoloNavMesh } from 'navcat/blocks';
import { createNavMeshHelper, type DebugObject, getPositionsAndIndices } from 'navcat/three';
import type { Mount } from '@/types.ts';
import { barChart } from '../../shared/g-panel.ts';
import { courtyard } from '../../shared/levels.ts';
import { navOptions } from '../../shared/options.ts';
import { createStage } from '../../shared/stage.ts';

// Finer voxels take longer; the card cycles through them, the full view has a slider.
const CELL_SIZES = [0.4, 0.25, 0.15, 0.1];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    camera: [4, 28.3, 28.3],
    target: [4, 0, 0],
    spin: 0.05,
    hint: 'Every step of the build records its time on the BuildContext; bars show how long each took.',
  });
  const level = courtyard();
  stage.add(level.group);
  const [positions, indices] = getPositionsAndIndices(level.meshes);
  const chart = barChart(stage, 'ms', stage.preview ? 190 : 330);

  let helper: DebugObject | null = null;
  const generate = (cellSize: number): void => {
    const { navMesh, intermediates } = generateSoloNavMesh({ positions, indices }, navOptions({ cellSize }));
    stage.drop(helper);
    helper = stage.show(createNavMeshHelper(navMesh));

    // BuildContext holds `times` (name and duration of each start/end pair) and `logs`.
    const buildContext = intermediates.buildContext;
    BuildContext.info(buildContext, `cellSize ${cellSize}`);
    const steps = buildContext.times.filter((t) => t.name !== 'navmesh generation');
    // a card has room for the five slowest steps only
    const shownSteps = stage.preview ? [...steps].sort((a, b) => b.duration - a.duration).slice(0, 5) : steps;
    chart.set(shownSteps.map((t) => ({ label: t.name, value: t.duration })));
    const total = buildContext.times.find((t) => t.name === 'navmesh generation')?.duration ?? 0;
    const lines = buildContext.logs.map((l) => `log: ${l.message}`).join('\n');
    stage.say(`cellSize ${cellSize}: ${total.toFixed(0)} ms in total, ${buildContext.logs.length} log lines${lines ? '\n' + lines : ''}`);
  };

  generate(CELL_SIZES[1]!);
  const slider = stage.slider('cellSize', { min: 0.1, max: 0.4, step: 0.05, value: CELL_SIZES[1]!, onInput: generate });
  if (!slider) stage.every(2600, (i) => generate(CELL_SIZES[i % CELL_SIZES.length]!));
  return stage.dispose;
};

export default mount;
