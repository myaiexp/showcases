// A two-colour dithered planet on a retro game screen
import { ShaderMount, DitheringShapes, DitheringTypes, ditheringFragmentShader, getShaderColorFromString, type DitheringType, type DitheringUniforms } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { h } from '@/ui/dom.ts';
import { createStage } from '../../shared/stage.ts';
import { patternSizing } from '../../shared/sizing.ts';
import { select, slider } from '../../shared/panel.ts';
import './style.css';

const TYPES = Object.keys(DitheringTypes) as DitheringType[];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420 });
  stage.box.append(h('div', { class: 'hud' }, h('span', {}, 'SECTOR 7'), h('span', {}, 'PRESS START')));

  const uniforms = {
    u_colorBack: getShaderColorFromString('#0f380f'),
    u_colorFront: getShaderColorFromString('#9bbc0f'),
    u_shape: DitheringShapes.sphere,
    u_type: DitheringTypes['4x4'],
    // Dither cells in CSS pixels: big cells read as a low-resolution screen.
    u_pxSize: stage.preview ? 3 : 4,
    ...patternSizing({ scale: 0.55 }),
  } satisfies DitheringUniforms;
  const planet = stage.own(new ShaderMount(stage.box, ditheringFragmentShader, uniforms, undefined, 1, 0, stage.minPixelRatio, stage.maxPixelCount));

  const typeRow = select(stage.panel, 'type', TYPES, '4x4', (t) => planet.setUniforms({ u_type: DitheringTypes[t] }));
  slider(stage.panel, 'size (px)', { min: 1, max: 12, step: 0.5, value: 4 }, (v) => planet.setUniforms({ u_pxSize: v }));
  slider(stage.panel, 'scale', { min: 0.2, max: 1.5, value: 0.55 }, (v) => planet.setUniforms({ u_scale: v }));
  // A card walks through the four dither matrices.
  if (stage.preview) {
    let i = 2;
    stage.every(2500, () => {
      i = (i + 1) % TYPES.length;
      planet.setUniforms({ u_type: DitheringTypes[TYPES[i]!] });
      typeRow.set(TYPES[i]!);
    });
  }
  return () => stage.dispose();
};

export default mount;
