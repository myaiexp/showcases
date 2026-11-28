// u_scale and u_rotation: zoom and turn a pattern about its centre
import { ShaderMount, ShaderFitOptions, dotGridFragmentShader } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { dotsLook } from '../../shared/subjects.ts';
import { slider } from '../../shared/panel.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const sizing = {
    u_fit: ShaderFitOptions.none,
    u_scale: 1, // overall zoom, 0.01…4
    u_rotation: 0, // degrees, 0…360
    u_originX: 0.5,
    u_originY: 0.5,
    u_offsetX: 0,
    u_offsetY: 0,
    u_worldWidth: 0,
    u_worldHeight: 0,
  };
  const shader = stage.own(
    new ShaderMount(stage.box, dotGridFragmentShader, { ...dotsLook(), ...sizing }, undefined, 0, 0, stage.minPixelRatio, stage.maxPixelCount),
  );

  const scale = slider(stage.panel, 'scale', { min: 0.2, max: 4, value: 1 }, (v) => shader.setUniforms({ u_scale: v }));
  const rotation = slider(stage.panel, 'rotation', { min: 0, max: 360, value: 0 }, (v) => shader.setUniforms({ u_rotation: v }));
  stage.loop((t) => {
    if (!stage.preview) return;
    const s = 1 + 0.7 * Math.sin(t * 0.7);
    const r = (t * 20) % 360;
    shader.setUniforms({ u_scale: s, u_rotation: r });
    scale.set(s);
    rotation.set(r);
  });
  return () => stage.dispose();
};

export default mount;
