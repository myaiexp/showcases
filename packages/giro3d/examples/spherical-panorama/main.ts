// Spherical panorama: an equirectangular picture painted in code, seen from inside a SphericalPanorama
import type { PerspectiveCamera } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import Extent from '@giro3d/giro3d/core/geographic/Extent.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import { FirstPersonControls } from '@giro3d/giro3d/controls/FirstPersonControls.js';
import SphericalPanorama from '@giro3d/giro3d/entities/SphericalPanorama.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, heightAt } from '../../shared/terrain.ts';

/** FirstPersonControls has no dispose of its own: this one only switches itself off, for stage.own. */
class LookControls extends FirstPersonControls {
  public dispose(): void {
    this.enabled = false;
  }
}

/** A 2:1 picture of the valley's skyline as seen from its floor, 360° round, with compass marks. */
function paintPanorama(width: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = width / 2;
  const g = c.getContext('2d')!;
  const sky = g.createLinearGradient(0, 0, 0, c.height / 2);
  sky.addColorStop(0, '#2b4a8c');
  sky.addColorStop(1, '#bcd8ee');
  g.fillStyle = sky;
  g.fillRect(0, 0, width, c.height / 2);
  g.fillStyle = '#3d4a3a';
  g.fillRect(0, c.height / 2, width, c.height / 2);
  // The skyline: terrain heights sampled all round the valley floor, as an angle above the horizon.
  g.beginPath();
  g.moveTo(0, c.height / 2);
  for (let px = 0; px <= width; px += 4) {
    const az = (px / width) * Math.PI * 2 - Math.PI; // -180°..180°, 0° is the centre of the image (east)
    let top = 0;
    for (let d = 1800; d < 9000; d += 150) {
      const dz = heightAt(Math.cos(az) * d, Math.sin(az) * d - 1800) - 260;
      top = Math.max(top, Math.atan2(dz, d));
    }
    g.lineTo(px, c.height / 2 - (top / (Math.PI / 2)) * (c.height / 2));
  }
  g.lineTo(width, c.height / 2);
  g.closePath();
  g.fillStyle = '#4b5a46';
  g.fill();
  g.fillStyle = '#ffffff';
  g.font = `${width / 40}px ui-monospace,monospace`;
  g.textAlign = 'center';
  for (const [label, deg] of [['E', 0], ['N', 90], ['W', 180], ['S', -90], ['W', -180]] as const) {
    g.fillText(label, width / 2 + (deg / 360) * width, c.height / 2 + width / 20);
  }
  return c;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to look around' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#000000' }));

  // A sphere of radius 5 around the origin; the picture is a layer in the 'equirectangular' system.
  const panorama = new SphericalPanorama({ radius: 5 });
  instance.add(panorama);
  panorama.addLayer(
    new ColorLayer({
      source: new StaticImageSource({ source: paintPanorama(ctx.preview ? 1024 : 2048), extent: Extent.fullEquirectangularProjection, flipY: false }),
    }),
  );

  const camera = instance.view.camera as PerspectiveCamera;
  camera.position.set(0, 0, 0);
  camera.near = 0.1;
  camera.far = 50;
  camera.fov = 75;
  camera.updateProjectionMatrix();
  camera.up.set(0, 0, 1);
  camera.lookAt(0, 1, 0.5); // the middle of the picture lies along +Y (the panorama's own forward)
  if (ctx.preview) {
    stage.tick(instance, (_dt, t) => {
      camera.lookAt(Math.sin(t * 0.3), Math.cos(t * 0.3), 0.5);
    });
  } else {
    // Drag to turn the head; a 2:1 picture covers the whole sphere.
    stage.own(new LookControls(instance, { panoramaRatio: 2, moveSpeed: 0 }));
  }
  stage.say('SphericalPanorama + StaticImageSource in the equirectangular CRS, seen with FirstPersonControls');
  return stage.dispose;
};

export default mount;
