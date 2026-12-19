// Palette Lab: the world choropleth and the volcano raster, both coloured by the ramp
import * as d3 from 'd3';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import type { Ramp } from './scale.ts';
import { surface, type Sized } from './viewutil.ts';

export interface MapView extends Sized {
  /** Hands over the countries and one field value in [0, 1] for each. */
  load(countries: FeatureCollection<Geometry, { name: string }>, values: number[]): void;
  draw(ramp: Ramp): void;
}

const idx = (v: number, n: number): number => Math.max(0, Math.min(n - 1, Math.round(v * (n - 1))));

export function createMapView(host: HTMLElement): MapView {
  const svg = d3.create('svg').attr('class', 'pl-map').attr('role', 'img').attr('aria-label', 'World map coloured by a made-up field');
  host.append(svg.node()!);
  const g = svg.append('g');
  let shown: FeatureCollection<Geometry, { name: string }> | null = null;
  let values: number[] = [];
  let paths: SVGPathElement[] = [];
  let ramp: Ramp | null = null;
  let size: [number, number] = [0, 0];

  function fill(): void {
    if (!ramp) return;
    const css = ramp.css;
    paths.forEach((p, i) => p.setAttribute('fill', css[idx(values[i] ?? 0, css.length)] ?? '#000'));
  }
  function shape(): void {
    if (!shown || size[0] < 10) return;
    const projection = d3.geoEqualEarth().fitExtent(
      [
        [2, 2],
        [size[0] - 2, size[1] - 2],
      ],
      shown,
    );
    const path = d3.geoPath(projection);
    paths.forEach((p, i) => {
      const f = shown?.features[i];
      p.setAttribute('d', (f && path(f)) || '');
    });
  }

  return {
    resize(w, h) {
      size = [w, h];
      svg.attr('width', w).attr('height', h).attr('viewBox', [0, 0, w, h]);
      shape();
    },
    load(countries, vals) {
      // Antarctica stays out, so the other continents fill the box.
      const keep = countries.features.map((f, i) => [f, vals[i] ?? 0] as const).filter(([f]) => f.properties.name !== 'Antarctica');
      shown = { type: 'FeatureCollection', features: keep.map(([f]) => f) as Feature<Geometry, { name: string }>[] };
      values = keep.map(([, v]) => v);
      paths = g
        .selectAll<SVGPathElement, Feature<Geometry, { name: string }>>('path')
        .data(shown.features)
        .join('path')
        .nodes();
      shape();
      fill();
    },
    draw(r) {
      ramp = r;
      fill();
    },
  };
}

export interface VolcanoView extends Sized {
  load(width: number, height: number, values: number[]): void;
  draw(ramp: Ramp): void;
}

export function createVolcanoView(host: HTMLElement): VolcanoView {
  const s = surface(host);
  const bitmap = document.createElement('canvas');
  const bctx = bitmap.getContext('2d');
  let norm: number[] = [];
  let ramp: Ramp | null = null;

  function paint(): void {
    if (!ramp || !bctx || !norm.length || s.w < 4) return;
    const image = bctx.createImageData(bitmap.width, bitmap.height);
    const n = ramp.css.length;
    norm.forEach((v, i) => {
      const k = idx(v, n) * 3;
      image.data.set([ramp?.rgb[k] ?? 0, ramp?.rgb[k + 1] ?? 0, ramp?.rgb[k + 2] ?? 0, 255], i * 4);
    });
    bctx.putImageData(image, 0, 0);
    // Cover the box, cropping the long side.
    const k = Math.max(s.w / bitmap.width, s.h / bitmap.height);
    const [dw, dh] = [bitmap.width * k, bitmap.height * k];
    s.ctx.imageSmoothingEnabled = true;
    s.ctx.drawImage(bitmap, (s.w - dw) / 2, (s.h - dh) / 2, dw, dh);
  }

  return {
    resize(w, h) {
      s.resize(w, h);
      paint();
    },
    load(width, height, values) {
      bitmap.width = width;
      bitmap.height = height;
      const [lo, hi] = d3.extent(values);
      norm = values.map((v) => (hi === lo || lo === undefined || hi === undefined ? 0.5 : (v - lo) / (hi - lo)));
      paint();
    },
    draw(r) {
      ramp = r;
      paint();
    },
  };
}
