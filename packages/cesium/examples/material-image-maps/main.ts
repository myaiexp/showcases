// Image, DiffuseMap and AlphaMap materials fed with canvases painted in code
import { Cartesian2, CesiumWidget, Color, Material } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { lookAt, slateGlobe } from '../../shared/b-view.ts';
import { patch, row } from '../../shared/b-patch.ts';
import { glow, tiles } from '../../shared/b-sprites.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  slateGlobe(widget);
  lookAt(widget, { lon: 0, lat: 0, range: stage.preview ? 4400 : 3400, pitch: -90 });

  // `image` takes a URL, a data: URI or a canvas.
  const picture = tiles('#e4572e', '#17bebb', 64, 4);
  const image = Material.fromType('Image', { image: picture, repeat: new Cartesian2(1, 1) });
  // DiffuseMap reads only the colour channels you name, and tiles with `repeat`.
  const diffuse = Material.fromType('DiffuseMap', { image: picture, channels: 'rgb', repeat: new Cartesian2(3, 3) });
  // AlphaMap takes one channel as opacity: here a soft glow's red channel, over a grey base.
  const alpha = new Material({
    fabric: {
      materials: {
        mask: { type: 'AlphaMap', uniforms: { image: glow(64), channel: 'a' } },
        base: { type: 'Color', uniforms: { color: Color.fromCssColorString('#ffd166') } },
      },
      components: { diffuse: 'base.diffuse', alpha: 'mask.alpha' },
    },
  });
  [image, diffuse, alpha].forEach((m, i) => patch(widget.scene, m, row(i, 3)));

  let tile = 3;
  stage.loop((_dt, t) => {
    const r = stage.preview ? 1 + 3 * (0.5 + 0.5 * Math.sin(t)) : tile;
    diffuse.uniforms.repeat = new Cartesian2(r, r);
    image.uniforms.repeat = new Cartesian2(Math.max(1, Math.round(r / 2)), Math.max(1, Math.round(r / 2)));
  });

  if (stage.bar) slider(stage.bar, 'repeat', [1, 8, 1], tile, (v) => (tile = v));
  return () => stage.dispose();
};

export default mount;
