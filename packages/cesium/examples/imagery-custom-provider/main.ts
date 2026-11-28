// A custom imagery provider: requestImage paints a Mandelbrot tile to a canvas
import { Cartesian3, CesiumWidget, Event, GeographicTilingScheme, ImageryProvider, Rectangle } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

/** The members Cesium reads from any ImageryProvider; requestImage returns a canvas. */
/** The typings model ImageryProvider as a class, so a hand-written provider needs this one cast. */
const asProvider = (p: MandelbrotProvider): ImageryProvider => p as unknown as ImageryProvider;

class MandelbrotProvider {
  readonly tilingScheme = new GeographicTilingScheme();
  readonly rectangle = Rectangle.fromDegrees(-180, -90, 180, 90);
  readonly tileWidth = 48;
  readonly tileHeight = 48;
  readonly minimumLevel = 0;
  readonly maximumLevel = 6;
  readonly tileDiscardPolicy = undefined;
  readonly errorEvent = new Event();
  readonly credit = undefined;
  readonly proxy = undefined;
  readonly hasAlphaChannel = true;
  iterations = 40;

  async requestImage(x: number, y: number, level: number): Promise<HTMLCanvasElement> {
    const canvas = document.createElement('canvas');
    canvas.width = this.tileWidth;
    canvas.height = this.tileHeight;
    const g = canvas.getContext('2d')!;
    const img = g.createImageData(this.tileWidth, this.tileHeight);
    // Tile extent in radians, mapped to the complex plane: longitude → real, latitude → imaginary.
    const r = this.tilingScheme.tileXYToRectangle(x, y, level);
    for (let py = 0; py < this.tileHeight; py++) {
      const lat = r.north - ((r.north - r.south) * py) / this.tileHeight;
      const ci = (lat / (Math.PI / 2)) * 1.3;
      for (let px = 0; px < this.tileWidth; px++) {
        const lon = r.west + ((r.east - r.west) * px) / this.tileWidth;
        const cr = (lon / Math.PI) * 1.8 - 0.6;
        let zr = 0, zi = 0, n = 0;
        while (n < this.iterations && zr * zr + zi * zi < 4) {
          [zr, zi] = [zr * zr - zi * zi + cr, 2 * zr * zi + ci];
          n++;
        }
        const o = (py * this.tileWidth + px) * 4;
        const inside = n === this.iterations;
        img.data[o] = inside ? 10 : 40 + n * 12;
        img.data[o + 1] = inside ? 10 : 80 + n * 6;
        img.data[o + 2] = inside ? 40 : 255 - n * 8;
        img.data[o + 3] = 235;
      }
    }
    g.putImageData(img, 0, 0);
    return canvas;
  }
  pickFeatures(): undefined {
    return undefined;
  }
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits }));
  const provider = new MandelbrotProvider();
  // Any object with the provider's members works; the layer asks it for each tile.
  widget.imageryLayers.addImageryProvider(asProvider(provider));
  widget.camera.setView({ destination: Cartesian3.fromDegrees(-20, 5, stage.preview ? 16e6 : 11e6) });
  stage.loop((_dt, t) => {
    if (stage.preview) widget.camera.setView({ destination: Cartesian3.fromDegrees(-20 + 25 * Math.sin(t * 0.3), 5, 9e6 + 5e6 * Math.sin(t * 0.2)) });
  });
  if (stage.bar) {
    const layers = widget.imageryLayers;
    slider(stage.bar, 'Iterations (reload)', [10, 120, 10], provider.iterations, (v) => {
      provider.iterations = v;
      const old = layers.get(layers.length - 1);
      layers.remove(old);
      layers.addImageryProvider(asProvider(provider));
    });
  }
  return () => stage.dispose();
};

export default mount;
