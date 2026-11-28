// SlopeRamp and AspectRamp globe materials: steepness and facing as colour
import { Cartesian3, Math as CesiumMath, CesiumWidget, HeadingPitchRange, Material } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { heightmapTerrain, mountains, RANGE } from '../../shared/a-terrain.ts';
import { paint } from '../../shared/a-paint.ts';
import { select } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(
    new CesiumWidget(stage.container, { baseLayer: false, terrainProvider: heightmapTerrain(mountains), creditContainer: stage.credits }),
  );
  const globe = widget.scene.globe;
  // SlopeRamp reads the strip from flat (left) to vertical (right); AspectRamp wraps around the compass.
  const slopeStrip = paint(256, 1, (g, w) => {
    const grad = g.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, '#1b9e77');
    grad.addColorStop(0.5, '#e6ab02');
    grad.addColorStop(1, '#d7191c');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, 1);
  });
  const aspectStrip = paint(256, 1, (g, w) => {
    const grad = g.createLinearGradient(0, 0, w, 0);
    for (let i = 0; i <= 8; i++) grad.addColorStop(i / 8, `hsl(${(i / 8) * 360}, 75%, 55%)`);
    g.fillStyle = grad;
    g.fillRect(0, 0, w, 1);
  });
  const materials = {
    SlopeRamp: Material.fromType('SlopeRamp', { image: slopeStrip }),
    AspectRamp: Material.fromType('AspectRamp', { image: aspectStrip }),
  };
  const show = (name: keyof typeof materials): void => {
    globe.material = materials[name];
  };
  show('SlopeRamp');
  // lookAt aims the camera at the subject, so rotateRight below circles it (from a plain setView it
  // would circle the Earth's centre and carry the subject out of view).
  widget.camera.lookAt(Cartesian3.fromDegrees(RANGE.lon, RANGE.lat), new HeadingPitchRange(0, CesiumMath.toRadians(-25), 120000));
  stage.loop((dt) => widget.camera.rotateRight(dt * 0.1));
  if (stage.preview) stage.every(3000, (i) => show(i % 2 ? 'AspectRamp' : 'SlopeRamp'));
  if (stage.bar) select(stage.bar, 'Material', ['SlopeRamp', 'AspectRamp'] as const, 'SlopeRamp', show);
  return () => stage.dispose();
};

export default mount;
