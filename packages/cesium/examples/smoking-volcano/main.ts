// A volcano computed as terrain, with a smoke plume and ember bursts from particle systems
import {
  Cartesian2,
  Cartesian3,
  CesiumWidget,
  Color,
  ConeEmitter,
  CustomHeightmapTerrainProvider,
  createElevationBandMaterial,
  HeadingPitchRange,
  Math as CesiumMath,
  Matrix4,
  ParticleBurst,
  ParticleSystem,
  SphereEmitter,
  Transforms,
  type Particle,
} from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

const PEAK = { lon: 15.0, lat: 37.75 };

/** A cone 3 km tall and ~12 km wide with a crater on top, in metres. */
function volcano(lon: number, lat: number): number {
  const dx = (lon - PEAK.lon) * 111 * Math.cos((PEAK.lat * Math.PI) / 180);
  const dy = (lat - PEAK.lat) * 111;
  const d = Math.hypot(dx, dy); // km
  const cone = Math.max(0, 3000 - d * 480 + 40 * Math.sin(Math.atan2(dy, dx) * 9));
  const crater = d < 0.6 ? (0.6 - d) * 500 : 0;
  return cone - crater + 50;
}

/** A soft round sprite: white in the middle, transparent at the edge. */
function puff(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return c;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const size = 48;
  const terrainProvider = new CustomHeightmapTerrainProvider({
    width: size,
    height: size,
    callback(x, y, level) {
      const r = terrainProvider.tilingScheme.tileXYToRectangle(x, y, level);
      const heights = new Float32Array(size * size);
      for (let row = 0; row < size; row++) {
        const lat = CesiumMath.toDegrees(r.north - ((r.north - r.south) * row) / (size - 1));
        for (let col = 0; col < size; col++) {
          heights[row * size + col] = volcano(CesiumMath.toDegrees(r.west + ((r.east - r.west) * col) / (size - 1)), lat);
        }
      }
      return heights;
    },
  });

  const widget = stage.own(
    new CesiumWidget(stage.container, {
      baseLayer: naturalEarth(),
      terrainProvider,
      creditContainer: stage.credits,
      shouldAnimate: true,
    }),
  );
  const scene = widget.scene;
  // Computed terrain has no vertex normals, so sunlight cannot shade it: colour it by height instead.
  scene.globe.material = createElevationBandMaterial({
    scene,
    layers: [
      {
        entries: [
          { height: 0, color: Color.fromCssColorString('#2f5d3a') },
          { height: 900, color: Color.fromCssColorString('#6b6a3c') },
          { height: 1900, color: Color.fromCssColorString('#5a4a3f') },
          { height: 2700, color: Color.fromCssColorString('#2b2523') },
        ],
        extendUpwards: true,
      },
      // A glowing rim around the crater floor.
      { entries: [{ height: 2650, color: Color.ORANGERED }, { height: 2800, color: Color.ORANGERED.withAlpha(0) }] },
    ],
  });

  // Particles live in the summit's east-north-up frame: +Z is straight up out of the crater.
  const summit = Cartesian3.fromDegrees(PEAK.lon, PEAK.lat, 2980);
  const enu = Transforms.eastNorthUpToFixedFrame(summit);
  const east = Matrix4.multiplyByPointAsVector(enu, Cartesian3.UNIT_X, new Cartesian3());
  let wind = 60;
  const drift = (p: Particle, dt: number): void => {
    Cartesian3.add(p.velocity, Cartesian3.multiplyByScalar(east, wind * dt * 0.02, new Cartesian3()), p.velocity);
  };

  const image = puff();
  const smoke = scene.primitives.add(
    new ParticleSystem({
      image,
      modelMatrix: enu,
      emitter: new ConeEmitter(CesiumMath.toRadians(20)),
      emissionRate: stage.preview ? 12 : 30,
      sizeInMeters: true,
      startScale: 1,
      endScale: 6,
      imageSize: new Cartesian2(260, 260),
      minimumSpeed: 60,
      maximumSpeed: 110,
      minimumParticleLife: 10,
      maximumParticleLife: 16,
      startColor: Color.fromCssColorString('#8a8580').withAlpha(0.7),
      endColor: Color.fromCssColorString('#d8d4cf').withAlpha(0),
      updateCallback: drift,
    }),
  );
  // Embers: bursts every few seconds from a small sphere at the vent, falling back as they cool.
  const embers = scene.primitives.add(
    new ParticleSystem({
      image,
      modelMatrix: enu,
      emitter: new SphereEmitter(40),
      emissionRate: 0,
      bursts: [0, 2.5, 4, 7].map((time) => new ParticleBurst({ time, minimum: 20, maximum: 40 })),
      lifetime: 8,
      loop: true,
      sizeInMeters: true,
      imageSize: new Cartesian2(40, 40),
      speed: 140,
      particleLife: 3,
      startColor: Color.YELLOW,
      endColor: Color.RED.withAlpha(0),
    }),
  );
  stage.onDispose(() => {
    scene.primitives.remove(smoke);
    scene.primitives.remove(embers);
  });

  // Orbit the summit: lookAt keeps the camera aimed at it from a heading that turns each frame.
  let heading = 0;
  stage.loop((dt) => {
    heading += dt * 0.12;
    widget.camera.lookAt(summit, new HeadingPitchRange(heading, CesiumMath.toRadians(-14), 11000));
  });

  if (stage.bar) slider(stage.bar, 'Wind', [0, 200, 5], wind, (v) => (wind = v));
  return () => stage.dispose();
};

export default mount;
