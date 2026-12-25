// Video element as a texture: a <video> fed by a canvas stream is read by createTexture()
import { textmode, type TextmodeTexture } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { animatedCanvas } from '../../shared/images.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'No video file: a canvas stream plays in a hidden <video>, and textmode.js reads that element.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 12) }));

  // A video needs a source; captureStream() turns a 2D canvas into a live MediaStream.
  const art = animatedCanvas({ width: 200, height: 120 });
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.srcObject = art.canvas.captureStream(30);
  // Everything made outside the Textmodifier is stopped here: the stream's tracks and the element.
  stage.onDispose(() => {
    video.pause();
    (video.srcObject as MediaStream | null)?.getTracks().forEach((track) => track.stop());
    video.srcObject = null;
  });

  let texture: TextmodeTexture | undefined;
  t.setup(async () => {
    art.paint(0);
    await video.play();
    // createTexture() needs the element to know its size, so wait for the first frame.
    if (video.videoWidth === 0) await new Promise((done) => video.addEventListener('loadedmetadata', done, { once: true }));
    texture = t.createTexture(video);
    texture.characters(' .:-=+*#%@').charColorMode('sampled');
  });

  stage.toggle('Tint with a fixed colour', {
    checked: false,
    onChange: (on) => texture?.charColorMode(on ? 'fixed' : 'sampled').charColor(120, 255, 170),
  });

  t.draw(() => {
    art.paint(t.secs);
    t.background(0);
    if (texture) t.image(texture, texture.width, texture.height);
  });

  return stage.dispose;
};

export default mount;
