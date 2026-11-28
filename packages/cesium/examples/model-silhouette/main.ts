// Silhouette outlines around models, with animated colour and size
import { Cartesian3, CesiumWidget, Color, JulianDate, Matrix4, Transforms } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { tower } from '../../shared/models.ts';
import { addModel } from '../../shared/b-model.ts';
import { drift, hue, lookAt, slateGlobe } from '../../shared/b-view.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  // Fix the clock at noon so models are sunlit whatever time it really is.
  widget.clock.currentTime = JulianDate.fromIso8601('2026-06-21T12:00:00Z');
  slateGlobe(widget);
  lookAt(widget, { lon: 0, lat: 0, height: 40, range: 260, pitch: -22 });

  const heights = [50, 90, 70, 120, 60];
  const models = await Promise.all(
    heights.map((h, i) =>
      addModel(stage, widget.scene, {
        url: tower(h),
        modelMatrix: Transforms.eastNorthUpToFixedFrame(Cartesian3.fromDegrees((i - 2) * 0.0004, 0, 0), undefined, new Matrix4()),
        // The outline is drawn around the whole model, in screen pixels.
        silhouetteColor: hue(i, 5, 0.9, 0.6),
        silhouetteSize: 3,
      }),
    ),
  );
  if (models.some((m) => !m)) return () => stage.dispose();

  let size = 3;
  stage.loop((_dt, t) =>
    models.forEach((m, i) => {
      if (!m) return;
      m.silhouetteSize = size * (0.6 + 0.4 * Math.sin(t * 2 + i));
      m.silhouetteColor = Color.fromHsl(((t * 0.1 + i / 5) % 1), 0.9, 0.6);
    }),
  );
  drift(stage, widget, 0.25);

  if (stage.bar) slider(stage.bar, 'silhouetteSize', [0, 8, 0.5], size, (v) => (size = v));
  return () => stage.dispose();
};

export default mount;
