// Silhouette and edge-detection stages outlining towers
import { CesiumWidget, Color, PostProcessStageLibrary } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { select, slider } from '../../shared/controls.ts';
import { city } from '../../shared/b-city.ts';
import { drift } from '../../shared/b-view.ts';

const modes = ['Silhouette (selected)', 'Edge detection (everything)'] as const;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  const towers = await city(stage, widget);
  if (!towers) return () => stage.dispose();
  const stages = widget.scene.postProcessStages;

  // A silhouette outlines whatever is in `selected` (models, primitives or features).
  const silhouette = stages.add(PostProcessStageLibrary.createSilhouetteStage());
  silhouette.uniforms.color = Color.YELLOW;
  silhouette.uniforms.length = 0.02;
  silhouette.selected = [towers[3]];
  // An edge-detection stage outlines every depth or colour edge it sees.
  const edges = stages.add(PostProcessStageLibrary.createEdgeDetectionStage());
  edges.uniforms.color = Color.CYAN;
  edges.uniforms.length = 0.02;
  edges.enabled = false;

  const choose = (m: (typeof modes)[number]): void => {
    silhouette.enabled = m === modes[0];
    edges.enabled = m === modes[1];
  };
  // Card: the selection moves from tower to tower, then edge detection takes over for a while.
  if (stage.preview) {
    stage.every(1500, (i) => {
      choose(i % 6 < 4 ? modes[0] : modes[1]);
      silhouette.selected = [towers[(i * 2) % towers.length]!];
    });
  }
  drift(stage, widget, 0.1);

  if (stage.bar) {
    select(stage.bar, 'Stage', modes, modes[0], choose);
    select(stage.bar, 'Selected tower', ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const, '4', (v) => (silhouette.selected = [towers[Number(v) - 1]!]));
    slider(stage.bar, 'length', [0.005, 0.1, 0.005], 0.02, (v) => {
      silhouette.uniforms.length = v;
      edges.uniforms.length = v;
    });
  }
  return () => stage.dispose();
};

export default mount;
