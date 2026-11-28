// TileCoordinatesImageryProvider labels every tile with its level
import { Cartesian3, CesiumWidget, Color, TileCoordinatesImageryProvider } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits }));
  // Each tile is drawn with a box and a "L: x: y:" label in the colour given here.
  widget.imageryLayers.addImageryProvider(new TileCoordinatesImageryProvider({ color: Color.CYAN, tileWidth: 256, tileHeight: 256 }));
  let height = 9e6;
  const go = (): void => widget.camera.setView({ destination: Cartesian3.fromDegrees(12, 45, height) });
  go();
  // The card slowly descends and climbs again, so tiles split into four at each new level.
  stage.loop((_dt, t) => {
    if (stage.preview) {
      height = 3e5 + 8.7e6 * (0.5 + 0.5 * Math.cos(t * 0.35));
      go();
    }
  });
  if (stage.bar) slider(stage.bar, 'Height (km)', [200, 12000, 100], height / 1000, (v) => {
    height = v * 1000;
    go();
  });
  return () => stage.dispose();
};

export default mount;
