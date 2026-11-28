// Camera.moveStart, moveEnd and changed events, with a log of what fired
import { Cartesian3, CesiumWidget, Math as CesiumMath } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { button, readout } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits }));
  const camera = widget.camera;
  camera.setView({ destination: Cartesian3.fromDegrees(0, 20, 20e6) });
  const out = stage.bar ? readout(stage.box) : null;

  let starts = 0;
  let ends = 0;
  let changes = 0;
  const show = (): void => {
    if (!out) return;
    const c = camera.positionCartographic;
    out.textContent = `moveStart ${starts}  moveEnd ${ends}  changed ${changes}\nlon ${CesiumMath.toDegrees(c.longitude).toFixed(1)}  lat ${CesiumMath.toDegrees(c.latitude).toFixed(1)}  height ${(c.height / 1000).toFixed(0)} km`;
  };
  camera.moveStart.addEventListener(() => starts++);
  camera.moveEnd.addEventListener(() => {
    ends++;
    show();
  });
  // changed fires once the camera has moved by percentageChanged of its view (default 0.5).
  camera.percentageChanged = 0.05;
  camera.changed.addEventListener(() => {
    changes++;
    show();
  });

  const spots = [[0, 20], [90, -10], [-100, 40], [30, 60]] as const;
  const go = (i: number): void => {
    const [lon, lat] = spots[i % spots.length]!;
    camera.flyTo({ destination: Cartesian3.fromDegrees(lon, lat, 14e6), duration: 1.6 });
  };
  stage.every(2600, go);
  if (stage.bar) button(stage.bar, 'Fly somewhere', () => go(Math.floor(Math.random() * 4)));
  return () => stage.dispose();
};

export default mount;
