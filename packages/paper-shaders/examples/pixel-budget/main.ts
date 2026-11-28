// minPixelRatio and maxPixelCount: one dot grid at three pixel budgets
import { ShaderMount, DotGridShapes, dotGridFragmentShader, getShaderColorFromString, type DotGridUniforms } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { patternSizing } from '../../shared/sizing.ts';
import { slider } from '../../shared/panel.ts';

// Total device pixels each canvas may have; the canvas is scaled down to fit and the browser stretches it.
const BUDGETS = [3000, 20000, 1920 * 1080 * 4];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { panes: BUDGETS.map((b) => `maxPixelCount ${b}`) });
  const uniforms = {
    u_colorBack: getShaderColorFromString('#101018'),
    u_colorFill: getShaderColorFromString('#ffcf5c'),
    u_colorStroke: getShaderColorFromString('#ff5c8a'),
    u_dotSize: 6,
    u_gapX: 18,
    u_gapY: 18,
    u_strokeWidth: 2,
    u_sizeRange: 0,
    u_opacityRange: 0,
    u_shape: DotGridShapes.diamond,
    ...patternSizing(),
  } satisfies DotGridUniforms;
  const mounts = BUDGETS.map((budget, i) =>
    stage.own(new ShaderMount(stage.panes[i]!.box, dotGridFragmentShader, uniforms, undefined, 0, 0, stage.minPixelRatio, budget)),
  );

  const label = (): void =>
    mounts.forEach((m, i) => {
      stage.panes[i]!.caption!.textContent = `max ${BUDGETS[i]} → ${m.canvasElement.width}×${m.canvasElement.height}`;
    });
  // setMinPixelRatio and setMaxPixelCount resize the canvas straight away.
  slider(stage.panel, 'minPixelRatio', { min: 0.25, max: 3, step: 0.25, value: stage.minPixelRatio }, (v) => {
    mounts.forEach((m) => m.setMinPixelRatio(v));
    label();
  });
  slider(stage.panel, 'left budget', { min: 500, max: 60000, step: 500, value: BUDGETS[0]! }, (v) => {
    BUDGETS[0] = v;
    mounts[0]!.setMaxPixelCount(v);
    label();
  });
  stage.after(50, label);
  // A card breathes the left pane's budget so the pixelation is easy to see change.
  if (stage.preview)
    stage.every(120, () => {
      BUDGETS[0] = Math.round(2000 + 18000 * (0.5 + 0.5 * Math.sin(performance.now() / 900)));
      mounts[0]!.setMaxPixelCount(BUDGETS[0]);
      label();
    });
  return () => stage.dispose();
};

export default mount;
