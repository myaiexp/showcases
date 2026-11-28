// EntityCluster on a CustomDataSource: nearby points merge into numbered
import { Cartesian3, CesiumWidget, Color, CustomDataSource, VerticalOrigin } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: true }));
  const ds = new CustomDataSource('cities');
  // Seeded scatter, so the card is the same every time.
  let seed = 7;
  const rnd = (): number => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < (stage.preview ? 120 : 300); i++) {
    ds.entities.add({ position: Cartesian3.fromDegrees(-6 + rnd() * 24, 38 + rnd() * 14), point: { pixelSize: 6, color: Color.fromHsl(0.55 + rnd() * 0.1, 0.9, 0.6) } });
  }
  ds.clustering.enabled = true;
  ds.clustering.pixelRange = 40;
  ds.clustering.minimumClusterSize = 3;
  // clusterEvent fires with the clustered ids and the primitives drawn for the cluster; style them here.
  ds.clustering.clusterEvent.addEventListener((ids, cluster) => {
    cluster.label.show = true;
    cluster.label.text = String(ids.length);
    cluster.label.font = 'bold 14px sans-serif';
    cluster.label.verticalOrigin = VerticalOrigin.CENTER;
    cluster.label.fillColor = Color.BLACK;
    cluster.billboard.show = false;
    cluster.point.show = true;
    cluster.point.pixelSize = 18 + Math.min(ids.length, 60) / 2;
    cluster.point.color = Color.fromCssColorString('#ffd166');
  });
  void widget.dataSources.add(ds);
  let height = 5e6;
  const go = (): void => widget.camera.setView({ destination: Cartesian3.fromDegrees(6, 45, height) });
  go();
  stage.loop((_dt, t) => {
    if (stage.preview) {
      height = 1.2e6 + 3.8e6 * (0.5 + 0.5 * Math.sin(t * 0.5));
      go();
    }
  });
  if (stage.bar) {
    slider(stage.bar, 'Camera height (km)', [500, 8000, 100], height / 1000, (v) => {
      height = v * 1000;
      go();
    });
    slider(stage.bar, 'pixelRange', [5, 150, 5], 40, (v) => (ds.clustering.pixelRange = v));
  }
  return () => stage.dispose();
};

export default mount;
