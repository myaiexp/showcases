// Combining materials: Stripe and Checkerboard inside one Fabric type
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
  lookAt(widget, { lon: 0, lat: 0, range: stage.preview ? 3400 : 2700, pitch: -90 });

  // `materials` names sub-materials; `components` reads them as `<name>.diffuse`, `<name>.alpha`, …
  // Giving the Fabric a `type` caches it, so later patches only need Material.fromType.
  const first = new Material({
    fabric: {
      type: 'ShowcaseStripedChecker',
      uniforms: { split: 0.5 },
      materials: {
        stripes: { type: 'Stripe', uniforms: { evenColor: Color.ORANGE, oddColor: Color.BLACK, repeat: 10 } },
        checks: { type: 'Checkerboard', uniforms: { lightColor: Color.WHITE, darkColor: Color.fromCssColorString('#3a5a8c'), repeat: new Cartesian2(8, 8) } },
      },
      components: {
        diffuse: 'mix(stripes.diffuse, checks.diffuse, step(split, materialInput.st.s))',
        alpha: '1.0',
      },
    },
  });
  const second = Material.fromType('ShowcaseStripedChecker');
  // Sub-materials are reachable by name to change their uniforms.
  second.materials.stripes.uniforms.evenColor = Color.LIMEGREEN;
  second.materials.checks.uniforms.repeat = new Cartesian2(4, 4);
  patch(widget.scene, first, row(0, 2));
  patch(widget.scene, second, row(1, 2));

  stage.loop((_dt, t) => {
    first.uniforms.split = 0.5 + 0.35 * Math.sin(t);
    second.uniforms.split = 0.5 - 0.35 * Math.sin(t);
    first.materials.stripes.uniforms.offset = t * 0.3;
  });

  if (stage.bar) slider(stage.bar, 'Stripe count', [2, 24, 1], 10, (v) => (first.materials.stripes.uniforms.repeat = v));
  return () => stage.dispose();
};

export default mount;
