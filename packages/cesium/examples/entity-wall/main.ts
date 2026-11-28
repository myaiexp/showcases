// WallGraphics: a curtain with varying top and bottom heights and a stripe
import { Cartesian3, CesiumWidget, Color, ConstantProperty, HeadingPitchRange, StripeMaterialProperty, StripeOrientation } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: true }));
  const lons = [-6, -3, 0, 3, 6, 9, 12];
  const top = lons.map((_, i) => 90000 + 60000 * Math.abs(Math.sin(i * 1.1)));
  // minimumHeights and maximumHeights give each vertex its own bottom and top; the wall is a ribbon between them.
  const wall = widget.entities.add({
    wall: {
      positions: Cartesian3.fromDegreesArrayHeights(lons.flatMap((lon, i) => [lon, 44 + Math.sin(i) * 2, top[i]!])),
      maximumHeights: top,
      minimumHeights: lons.map(() => 20000),
      material: new StripeMaterialProperty({
        evenColor: Color.fromCssColorString('#e76f51'),
        oddColor: Color.fromCssColorString('#264653'),
        repeat: 12,
        orientation: StripeOrientation.HORIZONTAL,
      }),
      outline: true,
      outlineColor: Color.WHITE,
    },
  });
  // lookAt aims the camera at the subject, so rotateRight below circles it (from a plain setView it
  // would circle the Earth's centre and carry the subject out of view).
  widget.camera.lookAt(Cartesian3.fromDegrees(3, 44), new HeadingPitchRange(0, -0.55, stage.preview ? 2.4e6 : 2e6));
  stage.loop((dt) => widget.camera.rotateRight(dt * 0.12));
  if (stage.bar) slider(stage.bar, 'Floor (km)', [0, 80, 5], 20, (v) => (wall.wall!.minimumHeights = new ConstantProperty(lons.map(() => v * 1000))));
  return () => stage.dispose();
};

export default mount;
