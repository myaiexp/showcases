// d3-geo through pathContext: a rotating orthographic globe drawn by cm.path
import * as cm from 'charmingjs';
import { geoGraticule10, geoOrthographic, geoPath } from 'd3';
import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import land110 from 'world-atlas/land-110m.json';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const topology = land110 as unknown as Topology;
const land = feature(topology, topology.objects.land as GeometryCollection);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 440 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const projection = geoOrthographic().translate([width / 2, height / 2]).scale(Math.min(width, height) * 0.46).clipAngle(90);
  const path = geoPath(projection);
  const graticule = geoGraticule10();

  // A geo object goes through geoPath into a recording context, and out come the commands.
  const commands = (object: Parameters<typeof path>[0]) => (): ReturnType<cm.PathContext['toArray']> => {
    const context = cm.pathContext();
    path.context(context as unknown as CanvasRenderingContext2D)(object);
    return context.toArray();
  };

  stage.loop((t) => {
    projection.rotate([t * 18, -18 + Math.sin(t * 0.4) * 10]);
    root.append(cm.clear, { fill: '#0d0f14' });
    root.append(cm.path, { d: commands({ type: 'Sphere' }), fill: '#10273d', stroke: '#4cc9f0', strokeWidth: 1.5 });
    root.append(cm.path, { d: commands(graticule), fill: 'transparent', stroke: '#2b4a63', strokeWidth: 0.6 });
    root.append(cm.path, { d: commands(land), fill: '#2fbf71', stroke: '#b8f2a1', strokeWidth: 0.6 });
    root.render();
  }, stage.preview ? 20 : 30);

  return stage.dispose;
};

export default mount;
