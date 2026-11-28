// Black and white, brightness and night vision stages
import { CesiumWidget, PostProcessStageLibrary } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { select, slider } from '../../shared/controls.ts';
import { city } from '../../shared/b-city.ts';
import { drift } from '../../shared/b-view.ts';

const names = ['None', 'Black and white', 'Brightness', 'Night vision'] as const;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  const towers = await city(stage, widget);
  if (!towers) return () => stage.dispose();
  const stages = widget.scene.postProcessStages;

  const bw = stages.add(PostProcessStageLibrary.createBlackAndWhiteStage());
  bw.uniforms.gradations = 5;
  const brightness = stages.add(PostProcessStageLibrary.createBrightnessStage());
  brightness.uniforms.brightness = 2.2;
  const night = stages.add(PostProcessStageLibrary.createNightVisionStage());

  const show = (name: (typeof names)[number]): void => {
    bw.enabled = name === 'Black and white';
    brightness.enabled = name === 'Brightness';
    night.enabled = name === 'Night vision';
  };
  show('Black and white');
  if (stage.preview) stage.every(1800, (i) => show(names[i % names.length]!));
  drift(stage, widget, 0.12);

  if (stage.bar) {
    select(stage.bar, 'Stage', names, 'Black and white', show);
    slider(stage.bar, 'gradations', [2, 20, 1], 5, (v) => (bw.uniforms.gradations = v));
    slider(stage.bar, 'brightness', [0, 4, 0.1], 2.2, (v) => (brightness.uniforms.brightness = v));
  }
  return () => stage.dispose();
};

export default mount;
