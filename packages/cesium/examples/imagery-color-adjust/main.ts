// ImageryLayer colour adjustments: brightness, contrast, hue
import { Cartesian3, CesiumWidget } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { button, slider } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits }));
  const layer = widget.imageryLayers.get(0);
  widget.camera.setView({ destination: Cartesian3.fromDegrees(20, 15, stage.preview ? 20e6 : 16e6) });
  stage.loop((dt) => widget.camera.rotateRight(dt * 0.05));

  // Each property can be set at any time; 1 (0 for hue) leaves the colours unchanged.
  const looks = [
    { hue: 0, saturation: 1, brightness: 1, contrast: 1, gamma: 1 },
    { hue: 2.2, saturation: 1.6, brightness: 1, contrast: 1, gamma: 1 },
    { hue: 0, saturation: 0, brightness: 1.2, contrast: 1.4, gamma: 1 },
    { hue: 0, saturation: 1, brightness: 0.6, contrast: 1, gamma: 2 },
  ];
  const apply = (l: (typeof looks)[number]): void => void Object.assign(layer, l);
  if (stage.preview) stage.every(1800, (i) => apply(looks[i % looks.length]!));
  if (stage.bar) {
    const bar = stage.bar;
    const sl = (key: 'hue' | 'saturation' | 'brightness' | 'contrast' | 'gamma', r: [number, number, number]): void => {
      slider(bar, key, r, layer[key], (v) => (layer[key] = v));
    };
    sl('hue', [0, 6.28, 0.05]);
    sl('saturation', [0, 3, 0.05]);
    sl('brightness', [0, 2.5, 0.05]);
    sl('contrast', [0, 3, 0.05]);
    sl('gamma', [0.2, 3, 0.05]);
    button(bar, 'Grey', () => apply(looks[2]!));
    button(bar, 'Reset', () => apply(looks[0]!));
  }
  return () => stage.dispose();
};

export default mount;
