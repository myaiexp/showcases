// img.pattern() makes a CanvasPattern from a picture; setTransform with a Mat's domMatrix turns and scales it
import { CanvasSpace, Img, Mat, Polygon } from 'pts';
import type { Mount } from '@/types.ts';
import { paintPicture } from '../../shared/picture.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The picture is the fill of a rectangle and a hexagon. The pointer sets the pattern\'s angle; time sets its scale.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0b0d16', retina: true }));
  const form = space.getForm();

  let pattern: CanvasPattern | null = null;
  let img: Img | null = null;
  let spin = true;

  Img.load(paintPicture(), { editable: true, space }).then((loaded) => {
    if (stage.disposed) return void loaded.dispose();
    img = loaded;
    pattern = loaded.pattern('repeat');
  });
  stage.onDispose(() => img?.dispose());

  space.add((time) => {
    if (!pattern || !img) return;
    const t = time / 1000;
    const angle = spin ? t * 0.3 : (space.pointer.x / space.width) * Math.PI * 2;
    const scale = 0.5 + 0.35 * Math.sin(t * 0.7);
    // scaledMatrix already accounts for the screen's pixel density
    pattern.setTransform(img.scaledMatrix.rotate2D(angle, space.center).scale2D([scale, scale], space.center).domMatrix);

    form.fill(pattern).stroke('#f4f1e8', 3).rect([[space.width * 0.04, space.height * 0.08], [space.width * 0.46, space.height * 0.92]]);
    form.fill(pattern).stroke('#f4f1e8', 3).polygon(Polygon.fromCenter([space.width * 0.74, space.center.y], Math.min(space.width * 0.24, space.height * 0.44), 6));
    stage.info(`pattern angle ${angle.toFixed(2)} rad   scale ${scale.toFixed(2)}`);
  });

  space.bindMouse().bindTouch().play();
  createGhost(stage, space).wander({ speed: 1 });
  stage.toggle('Spin with time', { checked: spin, onChange: (v) => (spin = v) });
  stage.say(stage.preview ? 'img.pattern, setTransform' : 'form.fill(img.pattern("repeat")) · pattern.setTransform(mat.domMatrix)');
  return stage.dispose;
};

export default mount;
