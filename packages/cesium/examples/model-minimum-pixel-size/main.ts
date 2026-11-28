// minimumPixelSize and maximumScale keep a model visible from afar
import { Cartesian3, CesiumWidget, JulianDate, Matrix4, Transforms } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider, toggle } from '../../shared/controls.ts';
import { tower } from '../../shared/models.ts';
import { addModel } from '../../shared/b-model.ts';
import { lookAt, slateGlobe } from '../../shared/b-view.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  // Fix the clock at noon so models are sunlit whatever time it really is.
  widget.clock.currentTime = JulianDate.fromIso8601('2026-06-21T12:00:00Z');
  slateGlobe(widget);

  const at = (east: number) => Transforms.eastNorthUpToFixedFrame(Cartesian3.fromDegrees(east / 111320, 0, 0), undefined, new Matrix4());
  const [plain, floor] = await Promise.all([
    addModel(stage, widget.scene, { url: tower(60), modelMatrix: at(-120) }),
    // Never drawn smaller than 56 px across, whatever the distance; but never scaled past 30x.
    addModel(stage, widget.scene, { url: tower(60), modelMatrix: at(120), minimumPixelSize: 56, maximumScale: 30 }),
  ]);
  if (!plain || !floor) return () => stage.dispose();

  let auto = true;
  let range = 300;
  const view = (r: number): void => lookAt(widget, { lon: 0, lat: 0, height: 30, range: r, pitch: -25, heading: 20 });
  view(range);
  // Zoom out and back in: the distance sweeps from 300 m to 30 km on a log scale.
  stage.loop((_dt, t) => {
    if (auto) view(300 * Math.pow(100, 0.5 - 0.5 * Math.cos(t * 0.5)));
  });

  if (stage.bar) {
    toggle(stage.bar, 'Auto zoom', true, (v) => (auto = v));
    slider(stage.bar, 'Distance (m)', [100, 30000, 100], range, (v) => ((range = v), view(v)));
    slider(stage.bar, 'minimumPixelSize', [0, 200, 8], 56, (v) => (floor.minimumPixelSize = v));
  }
  return () => stage.dispose();
};

export default mount;
