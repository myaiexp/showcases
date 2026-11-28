// ImageryLayer.cutoutRectangle cuts a window through the top layer to the grid
import { Cartesian3, CesiumWidget, Color, GridImageryProvider, ImageryLayer, Rectangle } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const grid = new ImageryLayer(
    new GridImageryProvider({ cells: 12, color: Color.LIME, backgroundColor: Color.fromCssColorString('#06251a') }),
  );
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: grid, creditContainer: stage.credits }));
  const top = naturalEarth();
  widget.imageryLayers.add(top);
  widget.camera.setView({ destination: Cartesian3.fromDegrees(10, 25, stage.preview ? 21e6 : 16e6) });

  // Wherever the rectangle covers, the top layer is transparent and the layer under it shows.
  let w = 60;
  let h = 40;
  let lon = 0;
  const cut = (): void => {
    top.cutoutRectangle = Rectangle.fromDegrees(lon - w / 2, 15 - h / 2, lon + w / 2, 15 + h / 2);
  };
  cut();
  stage.loop((_dt, t) => {
    if (stage.preview) {
      lon = 40 * Math.sin(t * 0.7);
      cut();
    }
  });
  if (stage.bar) {
    slider(stage.bar, 'Centre lon', [-120, 120, 1], lon, (v) => {
      lon = v;
      cut();
    });
    slider(stage.bar, 'Width°', [5, 160, 1], w, (v) => {
      w = v;
      cut();
    });
    slider(stage.bar, 'Height°', [5, 120, 1], h, (v) => {
      h = v;
      cut();
    });
  }
  return () => stage.dispose();
};

export default mount;
