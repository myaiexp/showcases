// A photo card behind ribbed fluted glass, with a caption laid over the glass
import {
  ShaderMount,
  GlassDistortionShapes,
  GlassGridShapes,
  flutedGlassFragmentShader,
  getShaderColorFromString,
  type FlutedGlassUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { h } from '@/ui/dom.ts';
import { createStage } from '../../shared/stage.ts';
import { objectSizing } from '../../shared/sizing.ts';
import { loadPicture } from '../../shared/images.ts';
import { slider } from '../../shared/panel.ts';
import './style.css';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 440 });
  const image = await loadPicture('landscape');
  if (ctx.signal.aborted) return () => stage.dispose();
  stage.box.append(h('div', { class: 'caption' }, h('strong', {}, 'Lake Ilo'), h('span', {}, 'Golden hour · 21:48')));

  const uniforms = {
    u_image: image,
    u_colorBack: getShaderColorFromString('#00000000'),
    u_colorShadow: getShaderColorFromString('#000000'),
    u_colorHighlight: getShaderColorFromString('#ffffff'),
    u_shadows: 0.45,
    u_highlights: 0.15,
    u_size: 0.55,
    u_angle: 15,
    u_distortion: 0.8,
    u_distortionShape: GlassDistortionShapes.prism,
    u_shape: GlassGridShapes.lines,
    u_shift: 0,
    u_blur: 0.2,
    u_edges: 0.25,
    u_stretch: 0,
    // Margins keep a clear strip of photo at the bottom, under the caption.
    u_marginLeft: 0,
    u_marginRight: 0,
    u_marginTop: 0,
    u_marginBottom: 0.3,
    u_grainMixer: 0,
    u_grainOverlay: 0.05,
    ...objectSizing({ fit: 'cover' }),
  } satisfies FlutedGlassUniforms;
  const glass = stage.own(
    new ShaderMount(stage.box, flutedGlassFragmentShader, uniforms, undefined, 0, 0, stage.minPixelRatio, stage.maxPixelCount, ['u_image']),
  );

  slider(stage.panel, 'shift', { min: -1, max: 1, value: 0 }, (v) => glass.setUniforms({ u_shift: v }));
  slider(stage.panel, 'angle', { min: 0, max: 180, value: 15 }, (v) => glass.setUniforms({ u_angle: v }));
  slider(stage.panel, 'distortion', { min: 0, max: 1, value: 0.8 }, (v) => glass.setUniforms({ u_distortion: v }));
  slider(stage.panel, 'blur', { min: 0, max: 1, value: 0.2 }, (v) => glass.setUniforms({ u_blur: v }));
  slider(stage.panel, 'marginBottom', { min: 0, max: 0.5, value: 0.3 }, (v) => glass.setUniforms({ u_marginBottom: v }));
  // The glass is static (speed 0); the card slides the ribs sideways through `shift`.
  if (stage.preview) stage.loop((t) => glass.setUniforms({ u_shift: Math.sin(t * 0.7) }));
  return () => stage.dispose();
};

export default mount;
