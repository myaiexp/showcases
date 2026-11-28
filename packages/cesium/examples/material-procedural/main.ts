// Checkerboard, Stripe, Dot and Grid with animated uniforms
import { Cartesian2, CesiumWidget, Color, Material } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { lookAt, slateGlobe } from '../../shared/b-view.ts';
import { patch, row } from '../../shared/b-patch.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  slateGlobe(widget);
  lookAt(widget, { lon: 0, lat: 0, range: stage.preview ? 5200 : 4000, pitch: -90 });

  // Material.fromType builds a built-in material; `uniforms` are its inputs, editable at any time.
  const checker = Material.fromType('Checkerboard', {
    lightColor: Color.WHITE,
    darkColor: Color.fromCssColorString('#3a5a8c'),
    repeat: new Cartesian2(6, 6),
  });
  const stripe = Material.fromType('Stripe', {
    evenColor: Color.ORANGE,
    oddColor: Color.fromCssColorString('#2b2b3a'),
    repeat: 8,
    horizontal: true,
  });
  const dot = Material.fromType('Dot', {
    lightColor: Color.fromCssColorString('#ff6b9d'),
    darkColor: Color.fromCssColorString('#1d2433'),
    repeat: new Cartesian2(5, 5),
  });
  const grid = Material.fromType('Grid', {
    color: Color.LIMEGREEN,
    cellAlpha: 0.15,
    lineCount: new Cartesian2(6, 6),
    lineThickness: new Cartesian2(2, 2),
  });
  [checker, stripe, dot, grid].forEach((m, i) => patch(widget.scene, m, row(i)));

  let speed = 1;
  stage.loop((_dt, t) => {
    const k = t * speed;
    checker.uniforms.repeat = new Cartesian2(3 + 4 * (0.5 + 0.5 * Math.sin(k)), 3 + 4 * (0.5 + 0.5 * Math.sin(k)));
    stripe.uniforms.offset = k * 0.5;
    stripe.uniforms.repeat = 6 + Math.round(4 * Math.sin(k * 0.5));
    dot.uniforms.repeat = new Cartesian2(3 + 4 * (0.5 + 0.5 * Math.cos(k)), 3 + 4 * (0.5 + 0.5 * Math.cos(k)));
    grid.uniforms.lineOffset = new Cartesian2((k * 0.2) % 1, (k * 0.2) % 1);
  });

  if (stage.bar) slider(stage.bar, 'Speed', [0, 4, 0.1], 1, (v) => (speed = v));
  return () => stage.dispose();
};

export default mount;
