// Split imagery: one layer on each side of scene.splitPosition
import { Cartesian3, CesiumWidget, SplitDirection } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits }));
  const layers = widget.imageryLayers;
  // The base layer shows on the right of the split; a greyscale copy on top shows on the left.
  layers.get(0).splitDirection = SplitDirection.RIGHT;
  // fromProviderAsync returns the layer straight away; its provider arrives later.
  const grey = naturalEarth();
  layers.add(grey);
  grey.splitDirection = SplitDirection.LEFT;
  grey.saturation = 0;
  grey.contrast = 1.5;
  widget.camera.setView({ destination: Cartesian3.fromDegrees(10, 25, stage.preview ? 21e6 : 17e6) });

  // splitPosition runs from 0 (left edge) to 1 (right edge) of the canvas.
  widget.scene.splitPosition = 0.5;
  if (stage.preview) stage.loop((_dt, t) => (widget.scene.splitPosition = 0.5 + 0.35 * Math.sin(t * 0.8)));
  if (stage.bar) slider(stage.bar, 'splitPosition', [0, 1, 0.01], 0.5, (v) => (widget.scene.splitPosition = v));
  return () => stage.dispose();
};

export default mount;
