// CustomDataSource: a named group of entities shown or hidden as one layer
import { Cartesian3, CesiumWidget, Color, CustomDataSource } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { toggle } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: true }));
  const make = (name: string, color: Color, lat: number, shape: 'point' | 'box'): CustomDataSource => {
    const ds = new CustomDataSource(name);
    for (let i = 0; i < 8; i++) {
      const position = Cartesian3.fromDegrees(-20 + i * 6, lat);
      ds.entities.add(
        shape === 'point'
          ? { position, point: { pixelSize: 14, color } }
          : { position, box: { dimensions: new Cartesian3(180000, 180000, 400000), material: color } },
      );
    }
    return ds;
  };
  const layers = [make('Beacons', Color.CYAN, 50, 'point'), make('Towers', Color.ORANGE, 35, 'box'), make('Markers', Color.LIME, 20, 'point')];
  for (const ds of layers) void widget.dataSources.add(ds);
  widget.camera.setView({ destination: Cartesian3.fromDegrees(0, 20, stage.preview ? 1.1e7 : 8e6), orientation: { heading: 0, pitch: -1.2, roll: 0 } });
  // show hides every entity in the source at once.
  if (stage.preview) stage.every(1500, (i) => (layers[i % 3]!.show = !layers[i % 3]!.show));
  if (stage.bar) for (const ds of layers) toggle(stage.bar, ds.name, true, (v) => (ds.show = v));
  return () => stage.dispose();
};

export default mount;
