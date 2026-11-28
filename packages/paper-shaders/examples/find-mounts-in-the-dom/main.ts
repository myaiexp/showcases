// Find mounts by their data attribute and pause or play them all
import { ShaderMount, getShaderColorFromString, isPaperShaderElement, simplexNoiseFragmentShader, type SimplexNoiseUniforms } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { patternSizing } from '../../shared/sizing.ts';
import { buttons } from '../../shared/panel.ts';

const PALETTES = [
  ['#00ffd5', '#003b5c', '#ffffff'],
  ['#ff6b00', '#2b0040', '#ffd000'],
  ['#9eff00', '#00321f', '#ffffff'],
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { panes: ['running', 'running', 'running'] });
  // Mount three shaders and keep no references to them.
  stage.panes.forEach((pane, i) => {
    const colors = PALETTES[i]!;
    const uniforms = {
      u_colors: colors.map(getShaderColorFromString),
      u_colorsCount: colors.length,
      u_stepsPerColor: 3,
      u_softness: 0.2,
      ...patternSizing({ scale: 0.5 + i * 0.3 }),
    } satisfies SimplexNoiseUniforms;
    stage.own(new ShaderMount(pane.box, simplexNoiseFragmentShader, uniforms, undefined, 1.5, i * 1000, stage.minPixelRatio, stage.maxPixelCount));
  });

  // ...then find them again from the DOM alone.
  const setAll = (speed: number): void => {
    stage.root.querySelectorAll<HTMLElement>('[data-paper-shader]').forEach((node, i) => {
      if (!isPaperShaderElement(node)) return;
      node.paperShaderMount?.setSpeed(speed);
      stage.panes[i]!.caption!.textContent = speed ? 'running' : 'paused';
    });
  };
  buttons(stage.panel, [
    ['Pause all', () => setAll(0)],
    ['Play all', () => setAll(1.5)],
  ]);
  if (stage.preview) {
    let on = true;
    stage.every(1600, () => setAll((on = !on) ? 1.5 : 0));
  }
  return () => stage.dispose();
};

export default mount;
