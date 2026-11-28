// Glow, Arrow, Dash and Outline materials on one PolylineCollection
import { Cartesian3, CesiumWidget, Color, Material, PolylineCollection } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { lookAt, slateGlobe } from '../../shared/b-view.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  slateGlobe(widget);
  lookAt(widget, { lon: 0, lat: 0, range: stage.preview ? 5200 : 4000, pitch: -90 });

  const lines = widget.scene.primitives.add(new PolylineCollection());
  const wave = (lat: number): Cartesian3[] =>
    Array.from({ length: 30 }, (_, i) => Cartesian3.fromDegrees(-0.03 + i * 0.002, lat + Math.sin(i * 0.5) * 0.0015));

  const glow = Material.fromType('PolylineGlow', { color: Color.CYAN, glowPower: 0.25, taperPower: 1 });
  const arrow = Material.fromType('PolylineArrow', { color: Color.ORANGE });
  const dash = Material.fromType('PolylineDash', { color: Color.LIMEGREEN, gapColor: Color.TRANSPARENT, dashLength: 16 });
  const outline = Material.fromType('PolylineOutline', { color: Color.WHITE, outlineColor: Color.MAGENTA, outlineWidth: 3 });

  [glow, arrow, dash, outline].forEach((material, i) => {
    lines.add({ positions: wave(0.009 - i * 0.006), width: i === 1 ? 18 : 12, material });
  });

  stage.loop((_dt, t) => {
    glow.uniforms.glowPower = 0.15 + 0.25 * (0.5 + 0.5 * Math.sin(t * 2));
    dash.uniforms.dashLength = 10 + 14 * (0.5 + 0.5 * Math.sin(t));
    outline.uniforms.outlineWidth = 1 + 4 * (0.5 + 0.5 * Math.cos(t * 1.5));
  });

  if (stage.bar) slider(stage.bar, 'taperPower', [0.1, 1, 0.1], 1, (v) => (glow.uniforms.taperPower = v));
  return () => stage.dispose();
};

export default mount;
