// Geom.toDegree, boundAngle, toRadian and perpendicular on the vector from the centre to the pointer
import { CanvasSpace, Geom, Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer around the centre. The angle is read back in degrees, wrapped by boundAngle, and the perpendicular is drawn.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();

  let offset = 0;

  space.add(() => {
    const c = space.center;
    const v = space.pointer.$subtract(c);
    const rad = v.angle(); // radians, -π..π
    const deg = Geom.boundAngle(Geom.toDegree(rad) + offset); // wrapped into 0..360 after adding the offset
    const r = Math.min(space.width, space.height) * 0.36;

    // dial: ticks every 30 degrees and the arc swept so far
    for (let a = 0; a < 360; a += 30) {
      const q = Geom.toRadian(a);
      form.strokeOnly('rgba(255,255,255,0.2)', 1).line([c.$add([Math.cos(q) * r, Math.sin(q) * r]), c.$add([Math.cos(q) * (r + 8), Math.sin(q) * (r + 8)])]);
    }
    form.strokeOnly('rgba(120,200,255,0.9)', 4).arc(c, r, 0, Geom.toRadian(deg));
    form.strokeOnly('rgba(255,255,255,0.25)', 1).point(c, r, 'circle');

    // the vector, and its two perpendiculars (Geom.perpendicular returns a Group of two Pts)
    form.strokeOnly('#ffd166', 2).line([c, space.pointer]);
    const perp = Geom.perpendicular(v.unit().multiply(r * 0.7));
    form.strokeOnly('#ff8fa3', 2).line([c.$add(perp[0]!), c.$add(perp[1]!)]);
    form.fillOnly('#fff').point(space.pointer, 4, 'circle');
    form.font(stage.preview ? 11 : 15).fillOnly('#f4f1e8').text(new Pt(c.x - 28, c.y + r + (stage.preview ? 0 : 28)), `${deg.toFixed(0)}°`);
    stage.info(`angle ${rad.toFixed(3)} rad = Geom.toDegree ${Geom.toDegree(rad).toFixed(1)}°\n+ offset ${offset}° → Geom.boundAngle ${deg.toFixed(1)}°   back: Geom.toRadian ${Geom.toRadian(deg).toFixed(3)}\nGeom.isPerpendicular(v, perp) = ${Geom.isPerpendicular(v, perp[0]!)}`);
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 1.2 });
  stage.slider('Offset (deg)', { min: -360, max: 360, step: 15, value: offset, onInput: (v) => (offset = v) });
  stage.say(stage.preview ? 'Geom.boundAngle, perpendicular' : 'Geom.toDegree(v.angle()) → Geom.boundAngle(deg + offset) · Geom.perpendicular(v)');
  return stage.dispose;
};

export default mount;
