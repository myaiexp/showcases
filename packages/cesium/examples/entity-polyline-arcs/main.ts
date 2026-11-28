// PolylineGraphics arcType and materials: geodesic
import {
  ArcType, Cartesian3, CesiumWidget, Color, PolylineArrowMaterialProperty, PolylineDashMaterialProperty, PolylineGlowMaterialProperty,
} from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { select } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: true }));
  const london = [-0.13, 51.5] as const;
  const tokyo = [139.7, 35.7] as const;
  const line = (arcType: ArcType, material: never): ReturnType<typeof widget.entities.add> =>
    widget.entities.add({
      polyline: {
        positions: Cartesian3.fromDegreesArray([...london, ...tokyo]),
        width: 6,
        arcType,
        material,
      },
    });
  // GEODESIC follows the great circle, RHUMB keeps a constant compass bearing, NONE is a straight chord through space.
  const geodesic = line(ArcType.GEODESIC, new PolylineGlowMaterialProperty({ glowPower: 0.3, color: Color.ORANGE }) as never);
  const rhumb = line(ArcType.RHUMB, new PolylineDashMaterialProperty({ color: Color.CYAN, dashLength: 20 }) as never);
  const none = line(ArcType.NONE, new PolylineArrowMaterialProperty(Color.LIME) as never);
  const arcs = { GEODESIC: geodesic, RHUMB: rhumb, NONE: none };
  for (const [lon, lat] of [london, tokyo]) widget.entities.add({ position: Cartesian3.fromDegrees(lon, lat), point: { pixelSize: 9, color: Color.WHITE } });
  widget.camera.setView({ destination: Cartesian3.fromDegrees(65, 55, stage.preview ? 2.2e7 : 1.6e7) });
  stage.loop((dt) => widget.camera.rotateRight(dt * 0.05));
  if (stage.bar) {
    const sel = select(stage.bar, 'Show', ['all', 'GEODESIC', 'RHUMB', 'NONE'] as const, 'all', (v) => {
      for (const [k, e] of Object.entries(arcs)) e.show = v === 'all' || v === k;
    });
    sel.value = 'all';
  }
  return () => stage.dispose();
};

export default mount;
