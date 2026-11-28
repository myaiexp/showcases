// GridImageryProvider draws a glowing graticule over the base layer
import { Cartesian3, CesiumWidget, Color, GridImageryProvider, ImageryLayer } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits }));
  widget.camera.setView({ destination: Cartesian3.fromDegrees(0, 20, stage.preview ? 20e6 : 15e6) });
  stage.loop((dt) => widget.camera.rotateRight(dt * 0.07));

  let layer: ImageryLayer | undefined;
  const build = (cells: number, glow: number): void => {
    if (layer) widget.imageryLayers.remove(layer);
    layer = widget.imageryLayers.addImageryProvider(
      new GridImageryProvider({
        cells,
        color: Color.fromCssColorString('#ffd166').withAlpha(0.9),
        glowColor: Color.fromCssColorString('#ff9f1c').withAlpha(0.35),
        glowWidth: glow,
        backgroundColor: Color.fromAlpha(Color.BLACK, 0.15),
      }),
    );
  };
  build(8, 6);
  if (stage.preview) stage.every(2200, (i) => build([8, 4, 16, 2][i % 4]!, 6 + (i % 3) * 4));
  if (stage.bar) {
    let cells = 8;
    let glow = 6;
    slider(stage.bar, 'cells', [1, 32, 1], cells, (v) => build((cells = v), glow));
    slider(stage.bar, 'glowWidth', [0, 20, 1], glow, (v) => build(cells, (glow = v)));
  }
  return () => stage.dispose();
};

export default mount;
