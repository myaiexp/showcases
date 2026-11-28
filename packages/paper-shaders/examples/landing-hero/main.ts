// A landing-page hero: headline and call to action drawn over a live mesh gradient
import { ShaderMount, getShaderColorFromString, meshGradientFragmentShader, type MeshGradientUniforms } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { h } from '@/ui/dom.ts';
import { createStage } from '../../shared/stage.ts';
import { objectSizing } from '../../shared/sizing.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 460, panel: false });

  // The page content is plain DOM inside the mount element: ShaderMount puts its canvas
  // behind the element's children (z-index -1 in an isolated stacking context).
  stage.box.append(
    h('div', { class: 'hero' },
      h('p', { class: 'eyebrow' }, 'Paper Shaders 0.0.82'),
      h('h1', {}, 'Backgrounds that move.'),
      h('p', { class: 'lede' }, 'One fragment shader, sized to its element, running at 60 fps behind your copy.'),
      h('a', { class: 'cta', href: '#/paper-shaders' }, 'Browse the gallery →'),
    ),
  );

  const colors = ['#ffd1a6', '#ff5e7e', '#6c2bd9', '#0b1d51', '#16c2c2'];
  const uniforms = {
    u_colors: colors.map(getShaderColorFromString),
    u_colorsCount: colors.length,
    u_distortion: 0.9,
    u_swirl: 0.55,
    u_grainMixer: 0.15,
    u_grainOverlay: 0.12,
    // `cover` fills a wide hero instead of letterboxing the square composition.
    ...objectSizing({ fit: 'cover' }),
  } satisfies MeshGradientUniforms;
  stage.own(new ShaderMount(stage.box, meshGradientFragmentShader, uniforms, undefined, 0.35, 0, stage.minPixelRatio, stage.maxPixelCount));

  return () => stage.dispose();
};

export default mount;
