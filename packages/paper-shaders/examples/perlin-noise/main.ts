// Perlin Noise: its 4 presets and every parameter
import {
  ShaderMount,
  getShaderColorFromString,
  perlinNoiseFragmentShader,
  type PerlinNoiseUniforms,
  type ShaderSizingUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { patternSizing } from '../../shared/sizing.ts';
import { colour, heading, presets, slider } from '../../shared/panel.ts';

// The presets the React package ships (perlinNoisePresets): each prop of the wrapper, plus its sizing.
const PRESETS: (Look & { name: string })[] = [
  {
    name: 'Default',
    speed: 0.5,
    sizing: patternSizing(),
    colorBack: '#632ad5',
    colorFront: '#fccff7',
    proportion: 0.35,
    softness: 0.1,
    octaveCount: 1,
    persistence: 1,
    lacunarity: 1.5,
  },
  {
    name: 'Nintendo Water',
    speed: 0.4,
    sizing: patternSizing({ scale: 5 }),
    colorBack: '#2d69d4',
    colorFront: '#d1eefc',
    proportion: 0.42,
    softness: 0,
    octaveCount: 2,
    persistence: 0.55,
    lacunarity: 1.8,
  },
  {
    name: 'Moss',
    speed: 0.02,
    sizing: patternSizing({ scale: 6.67 }),
    colorBack: '#05ff4a',
    colorFront: '#262626',
    proportion: 0.65,
    softness: 0.35,
    octaveCount: 6,
    persistence: 1,
    lacunarity: 2.55,
  },
  {
    name: 'Worms',
    speed: 0,
    sizing: patternSizing({ scale: 0.9 }),
    colorBack: '#ffffff00',
    colorFront: '#595959',
    proportion: 0.5,
    softness: 0,
    octaveCount: 1,
    persistence: 1,
    lacunarity: 1.5,
  },
];

interface Look {
  speed: number;
  sizing: ShaderSizingUniforms;
  colorBack: string;
  colorFront: string;
  proportion: number;
  softness: number;
  octaveCount: number;
  persistence: number;
  lacunarity: number;
}

// How the wrapper's props become uniforms: colours through getShaderColorFromString, enums through the maps.
const uniformsOf = (p: Look) =>
  ({
    u_colorBack: getShaderColorFromString(p.colorBack),
    u_colorFront: getShaderColorFromString(p.colorFront),
    u_proportion: p.proportion,
    u_softness: p.softness,
    u_octaveCount: p.octaveCount,
    u_persistence: p.persistence,
    u_lacunarity: p.lacunarity,
    ...p.sizing,
  }) satisfies PerlinNoiseUniforms;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const first = PRESETS[0]!;
  const look: Look = { ...first };

  // ShaderMount(parent, fragmentShader, uniforms, webGlContextAttributes, speed, frame, minPixelRatio, maxPixelCount)
  const shader = stage.own(
    new ShaderMount(
      stage.box,
      perlinNoiseFragmentShader,
      uniformsOf(first),
      undefined,
      first.speed,
      0,
      stage.minPixelRatio,
      stage.maxPixelCount,
    ),
  );

  // Every control edits one field of `look` and pushes the whole uniform set again.
  const edit =
    <K extends keyof Look>(key: K) =>
    (value: Look[K]): void => {
      look[key] = value;
      shader.setUniforms(uniformsOf(look));
    };

  heading(stage.panel, 'Presets');
  const show = presets(stage.panel, PRESETS, (p) => {
    Object.assign(look, p);
    shader.setUniforms(uniformsOf(p));
    shader.setSpeed(p.speed);
    rows.colorBack.set(p.colorBack);
    rows.colorFront.set(p.colorFront);
    rows.proportion.set(p.proportion);
    rows.softness.set(p.softness);
    rows.octaveCount.set(p.octaveCount);
    rows.persistence.set(p.persistence);
    rows.lacunarity.set(p.lacunarity);
    rows.scale.set(p.sizing.u_scale);
    rows.rotation.set(p.sizing.u_rotation);
    rows.speed.set(p.speed);
  });

  heading(stage.panel, 'Parameters');
  const rows = {
    colorBack: colour(stage.panel, 'colorBack', first.colorBack, edit('colorBack')),
    colorFront: colour(stage.panel, 'colorFront', first.colorFront, edit('colorFront')),
    proportion: slider(stage.panel, 'proportion', { min: 0, max: 1, value: first.proportion }, edit('proportion')),
    softness: slider(stage.panel, 'softness', { min: 0, max: 1, value: first.softness }, edit('softness')),
    octaveCount: slider(stage.panel, 'octaveCount', { min: 1, max: 8, step: 1, value: first.octaveCount }, edit('octaveCount')),
    persistence: slider(stage.panel, 'persistence', { min: 0.3, max: 1, value: first.persistence }, edit('persistence')),
    lacunarity: slider(stage.panel, 'lacunarity', { min: 1.5, max: 10, value: first.lacunarity }, edit('lacunarity')),
    scale: slider(stage.panel, 'scale', { min: 0.01, max: 6, value: first.sizing.u_scale }, (v) => {
      look.sizing = { ...look.sizing, u_scale: v };
      shader.setUniforms({ u_scale: v });
    }),
    rotation: slider(stage.panel, 'rotation', { min: 0, max: 360, step: 1, value: first.sizing.u_rotation }, (v) => {
      look.sizing = { ...look.sizing, u_rotation: v };
      shader.setUniforms({ u_rotation: v });
    }),
    speed: slider(stage.panel, 'speed', { min: -2, max: 2, value: first.speed }, (v) => {
      look.speed = v;
      shader.setSpeed(v);
    }),
  };

  // A card has no buttons: it steps through the presets on its own.
  if (stage.preview) {
    let i = 0;
    stage.every(3500, () => show((i = (i + 1) % PRESETS.length)));
  }
  return () => stage.dispose();
};

export default mount;
