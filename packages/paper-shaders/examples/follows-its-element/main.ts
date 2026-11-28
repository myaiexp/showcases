// The canvas follows its element: resize the box and the shader refits
import { ShaderMount, getShaderColorFromString, wavesFragmentShader, type WavesUniforms } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { h } from '@/ui/dom.ts';
import { createStage } from '../../shared/stage.ts';
import { patternSizing } from '../../shared/sizing.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { panel: false, hint: 'Drag the bottom-right corner of the box.' });
  // A CSS-resizable element; the shader is mounted into it.
  const box = h('div', { class: 'resizable' });
  const size = h('div', { class: 'size' });
  box.append(size);
  stage.box.append(box);

  const uniforms = {
    u_colorFront: getShaderColorFromString('#ffbb00'),
    u_colorBack: getShaderColorFromString('#1a0f2e'),
    u_shape: 0,
    u_frequency: 0.5,
    u_amplitude: 0.5,
    u_spacing: 1.2,
    u_proportion: 0.1,
    u_softness: 0,
    ...patternSizing(),
  } satisfies WavesUniforms;
  const shader = stage.own(new ShaderMount(box, wavesFragmentShader, uniforms, undefined, 0, 0, stage.minPixelRatio, stage.maxPixelCount));

  // ShaderMount's ResizeObserver resizes the canvas (in device pixels) whenever the element changes size.
  stage.loop((t) => {
    if (stage.preview) box.style.width = `${50 + 45 * (0.5 + 0.5 * Math.sin(t))}%`;
    size.textContent = `${box.clientWidth}×${box.clientHeight} CSS px → canvas ${shader.canvasElement.width}×${shader.canvasElement.height}`;
  });
  return () => stage.dispose();
};

export default mount;
