// scene.drillPick lists everything stacked under a point
import { BillboardCollection, Cartesian2, Cartesian3, CesiumWidget, ScreenSpaceEventHandler, ScreenSpaceEventType } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { hue, lookAt, slateGlobe } from '../../shared/b-view.ts';
import { overlay } from '../../shared/b-overlay.ts';
import { paint } from '../../shared/b-sprites.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  slateGlobe(widget);
  lookAt(widget, { lon: 0, lat: 0, range: 900, pitch: -90 });
  const hud = overlay(stage);

  // Eight overlapping discs; each billboard's `id` is what picking reports.
  const discs = widget.scene.primitives.add(new BillboardCollection({ scene: widget.scene }));
  const n = 8;
  const centres: Cartesian3[] = [];
  for (let i = 0; i < n; i++) {
    const position = Cartesian3.fromDegrees((i - (n - 1) / 2) * 0.0007, Math.sin(i * 0.9) * 0.0004);
    centres.push(position);
    const color = hue(i, n, 0.75, 0.55, 0.75);
    discs.add({
      position,
      id: `disc ${i + 1}`,
      image: paint(96, 96, (g) => {
        g.fillStyle = color.toCssColorString();
        g.beginPath();
        g.arc(48, 48, 46, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#fff';
        g.font = 'bold 34px sans-serif';
        g.textAlign = 'center';
        g.fillText(String(i + 1), 48, 60);
      }),
    });
  }

  let limit = 8;
  const probe = (at: Cartesian2): void => {
    const top = widget.scene.pick(at) as { id?: string } | undefined;
    const all = widget.scene.drillPick(at, limit) as { id?: string }[];
    hud.dot(at);
    hud.text(`pick:      ${top?.id ?? '-'}\ndrillPick: ${all.map((p) => p.id?.replace('disc ', '')).join(', ') || '-'}`);
  };

  if (stage.preview) {
    // Sweep a scripted pointer along the row, halfway between disc centres so several overlap.
    stage.every(700, (i) => {
      const k = (i * 0.5) % (n - 1);
      const a = widget.scene.cartesianToCanvasCoordinates(Cartesian3.lerp(centres[Math.floor(k)]!, centres[Math.ceil(k)]!, k % 1, new Cartesian3()));
      if (a) probe(a);
    });
  } else {
    const handler = new ScreenSpaceEventHandler(widget.canvas);
    handler.setInputAction((m: { endPosition: Cartesian2 }) => probe(m.endPosition), ScreenSpaceEventType.MOUSE_MOVE);
    stage.onDispose(() => handler.destroy());
    hud.text('Move the pointer over the discs');
    if (stage.bar) slider(stage.bar, 'drillPick limit', [1, 8, 1], limit, (v) => (limit = v));
  }
  return () => stage.dispose();
};

export default mount;
