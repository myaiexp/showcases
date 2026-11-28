// Fabric source: a czm_getMaterial that draws moving rings
import { Cartesian2, CesiumWidget, Color, Material } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { lookAt, slateGlobe } from '../../shared/b-view.ts';
import { patch } from '../../shared/b-patch.ts';

/** The material's whole GLSL: czm_getMaterial reads the uniforms declared in the Fabric below. */
const ripplesGlsl = `
        czm_material czm_getMaterial(czm_materialInput materialInput)
        {
            czm_material m = czm_getDefaultMaterial(materialInput);
            float d = distance(materialInput.st, center);
            float wave = 0.5 + 0.5 * sin(d * rings * 6.2831853 - time * 3.0);
            float edge = smoothstep(0.5, 0.42, d);
            m.diffuse = mix(inner.rgb, outer.rgb, wave * wave);
            m.emission = outer.rgb * wave * wave * 0.4;
            m.specular = 0.4;
            m.shininess = 20.0;
            m.alpha = edge;
            return m;
        }`;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  slateGlobe(widget);
  lookAt(widget, { lon: 0, lat: 0, range: stage.preview ? 7500 : 4000, pitch: -90 });

  // `source` replaces `components`: it fills in a czm_material from czm_materialInput and our uniforms.
  const ripples = new Material({
    fabric: {
      uniforms: {
        time: 0,
        rings: 6,
        center: new Cartesian2(0.5, 0.5),
        inner: Color.fromCssColorString('#0b1d33'),
        outer: Color.fromCssColorString('#4cc9f0'),
      },
      source: ripplesGlsl,
    },
  });
  patch(widget.scene, ripples, [-0.025, -0.025, 0.025, 0.025]);

  stage.loop((_dt, t) => {
    ripples.uniforms.time = t;
    ripples.uniforms.center = new Cartesian2(0.5 + 0.08 * Math.cos(t * 0.7), 0.5 + 0.08 * Math.sin(t * 0.9));
  });

  if (stage.bar) slider(stage.bar, 'rings', [2, 16, 1], 6, (v) => (ripples.uniforms.rings = v));
  return () => stage.dispose();
};

export default mount;
