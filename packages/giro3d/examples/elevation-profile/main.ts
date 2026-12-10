// Elevation profile: sampling the map along a line and drawing the heights as a chart
import { BufferGeometry, Line, LineBasicMaterial, Vector3 } from 'three';
import Coordinates from '@giro3d/giro3d/core/geographic/Coordinates.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, VIEW, aerial } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The line is sampled 120 times with Map.getElevation; the chart redraws as finer tiles load' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 40 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  const geometry = stage.own(new BufferGeometry());
  const line = new Line(geometry, stage.own(new LineBasicMaterial({ color: '#ff3d81' })));
  line.frustumCulled = false;
  instance.add(line);

  const chart = document.createElement('canvas');
  chart.width = 300;
  chart.height = 90;
  chart.style.cssText = 'position:absolute;left:8px;top:8px;width:150px;height:45px;background:#000a;border-radius:4px;pointer-events:none';
  if (!ctx.preview) chart.style.cssText = 'position:absolute;left:8px;top:8px;width:300px;height:90px;background:#000a;border-radius:4px;pointer-events:none';
  stage.root.parentElement?.append(chart);

  const N = 120;
  const draw = (): void => {
    const points: Vector3[] = [];
    const heights: number[] = [];
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1);
      const x = -5000 + 10000 * u;
      const y = -4000 + 7000 * u + 1200 * Math.sin(u * Math.PI * 2);
      const result = map.getElevation({ coordinates: new Coordinates(CRS, x, y, 0) });
      const best = result.samples.sort((a, b) => a.resolution - b.resolution)[0];
      const h = best?.elevation ?? 0;
      heights.push(h);
      points.push(new Vector3(x, y, h + 60));
    }
    geometry.setFromPoints(points);
    const g = chart.getContext('2d')!;
    g.clearRect(0, 0, chart.width, chart.height);
    g.strokeStyle = '#ff7aa8';
    g.lineWidth = 2;
    g.beginPath();
    heights.forEach((h, i) => {
      const px = (i / (N - 1)) * chart.width;
      const py = chart.height - 6 - ((h - 200) / 2300) * (chart.height - 12);
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    });
    g.stroke();
    instance.notifyChange(map);
    stage.say(`profile: ${Math.round(Math.min(...heights))} m to ${Math.round(Math.max(...heights))} m along the line`);
  };
  stage.every(800, draw);
  stage.after(300, draw);

  stage.orbit(instance, { ...VIEW.steep, spin: 0.3 });
  return stage.dispose;
};

export default mount;
