// Triangulating a concave polygon on a tangent plane
import { Cartesian3, CesiumWidget, Color, EllipsoidTangentPlane, PolygonPipeline, WindingOrder } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { lines } from '../../shared/b-lines.ts';
import { overlay } from '../../shared/b-overlay.ts';
import { drift, hue, lookAt, slateGlobe } from '../../shared/b-view.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  slateGlobe(widget);
  lookAt(widget, { lon: 0, lat: 0, range: 9000, pitch: -90 });
  const hud = overlay(stage);
  const draw = lines(widget.scene);

  const build = (spikes: number): void => {
    draw.clear();
    // A star outline with `spikes` points, as 3D positions 800 m above the ground.
    const flat: number[] = [];
    for (let i = 0; i < spikes * 2; i++) {
      const a = (i / (spikes * 2)) * Math.PI * 2;
      const r = i % 2 ? 0.014 : 0.03;
      flat.push(r * Math.cos(a), r * Math.sin(a), 800);
    }
    const positions = Cartesian3.fromDegreesArrayHeights(flat);
    // Triangulation is 2D: project the points onto the tangent plane at their centre first.
    const plane = EllipsoidTangentPlane.fromPoints(positions);
    const flat2d = plane.projectPointsOntoPlane(positions);
    const winding = PolygonPipeline.computeWindingOrder2D(flat2d);
    const indices = PolygonPipeline.triangulate(flat2d);
    for (let t = 0; t < indices.length; t += 3) {
      const tri = [indices[t]!, indices[t + 1]!, indices[t + 2]!].map((i) => positions[i]!);
      draw.add([...tri, tri[0]!], hue(t / 3, indices.length / 3, 0.8, 0.6), 3);
    }
    draw.add([...positions, positions[0]!], Color.WHITE, 4);
    hud.text(`${positions.length} vertices -> ${indices.length / 3} triangles\nwinding ${winding === WindingOrder.CLOCKWISE ? 'clockwise' : 'counter-clockwise'}`);
  };
  build(7);

  if (stage.preview) stage.every(1600, (i) => build(4 + (i % 8)));
  drift(stage, widget, 0.05);

  if (stage.bar) slider(stage.bar, 'Spikes', [3, 16, 1], 7, build);
  return () => stage.dispose();
};

export default mount;
