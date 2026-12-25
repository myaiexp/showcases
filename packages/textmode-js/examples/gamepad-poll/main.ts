// Gamepad: gamepadConnected() plus polling t.gamepads for sticks and buttons inside draw()
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Connect a gamepad and press any button to wake it up. Left stick moves, south button recolours.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  let x = 0;
  let y = 0;
  let hue = 0;
  let status = 'no gamepad: showing a scripted demo stick';

  t.gamepadConnected((d) => (status = `connected: ${d.gamepad.id}`));
  t.gamepadDisconnected(() => (status = 'disconnected'));
  // Button transitions are events; held sticks are polled in draw().
  t.gamepadButtonPressed((d) => {
    if (d.standardButtonName === 'south') hue = (hue + 60) % 360;
  });

  t.draw(() => {
    t.background(8, 8, 16);
    const { cols, rows } = t.grid!;
    const pad = t.gamepads[0];
    let sx = 0;
    let sy = 0;
    if (pad?.standard) {
      sx = pad.standard.leftStick.x;
      sy = pad.standard.leftStick.y;
    } else {
      // Nothing connected (always true in a card): a scripted stick keeps the sketch alive.
      sx = Math.sin(t.secs * 0.9);
      sy = Math.cos(t.secs * 1.3);
      x = sx * cols * 0.3;
      y = sy * rows * 0.3;
      if (t.frameCount % 90 === 0) hue = (hue + 60) % 360;
    }
    if (pad?.standard) {
      x = Math.max(-cols / 2, Math.min(cols / 2 - 1, x + sx * 0.6));
      y = Math.max(-rows / 2, Math.min(rows / 2 - 1, y + sy * 0.4));
    }

    t.colorMode('hsl', 360, 100, 100, 1);
    t.push();
    t.translate(Math.round(x), Math.round(y));
    t.char('█');
    t.charColor(hue, 90, 60);
    t.point();
    t.pop();
    t.colorMode('rgb', 255);

    stage.say(`${status} | stick ${sx.toFixed(2)}, ${sy.toFixed(2)} | pads ${t.gamepads.length}`);
  });

  return stage.dispose;
};

export default mount;
