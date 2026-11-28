// CorridorGraphics: a road-like strip along a path
import { Cartesian3, CesiumWidget, Color, ConstantProperty, CornerType, HeadingPitchRange } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { select } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: true }));
  const path = Cartesian3.fromDegreesArray([-4, 42, -1, 46, 3, 43, 7, 47, 11, 44, 15, 48]);
  const corridor = widget.entities.add({
    corridor: {
      positions: path,
      width: 160000,
      cornerType: CornerType.ROUNDED,
      material: Color.fromCssColorString('#f4a261').withAlpha(0.9),
      height: 0,
      extrudedHeight: 30000,
      outline: true,
      outlineColor: Color.BLACK,
    },
  });
  // The centre line, to show where the corridor's corners come from.
  widget.entities.add({ polyline: { positions: path, width: 2, material: Color.WHITE } });
  // Aim at the middle of the path; a setView from the south looked past it.
  widget.camera.lookAt(Cartesian3.fromDegrees(5.5, 45), new HeadingPitchRange(0, -0.9, stage.preview ? 2.6e6 : 2.2e6));
  const corners = [CornerType.ROUNDED, CornerType.MITERED, CornerType.BEVELED];
  if (stage.preview) stage.every(3000, (i) => (corridor.corridor!.cornerType = new ConstantProperty(corners[i % 3]!)));
  if (stage.bar) {
    select(stage.bar, 'cornerType', ['ROUNDED', 'MITERED', 'BEVELED'] as const, 'ROUNDED', (v) => (corridor.corridor!.cornerType = new ConstantProperty(CornerType[v])));
  }
  return () => stage.dispose();
};

export default mount;
