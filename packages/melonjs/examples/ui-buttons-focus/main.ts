// UITextButton: a one-action button with a bounce, a key binding and keyboard focus
import { Application, input, timer, UIBaseElement, UITextButton } from 'melonjs';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#141a2c' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#141a2c');

  let clicks = 0;
  const say = (what: string) => stage.caption(`${what} (clicks: ${clicks})`);
  // No subclass: onClick runs on a COMPLETED click, a Space/Enter accept, or the bound key.
  const labels = ['Play', 'Options', 'Credits', 'Quit'];
  const buttons = labels.map((text, i) => {
    const button = new UITextButton(210, 70 + i * 62, {
      text,
      width: 220,
      height: 48,
      fontSize: 22,
      hoverScale: 1.06, // grows under the pointer or with the focus
      pressScale: 0.94, // shrinks while held
      // Only the first button takes a keyboard shortcut here: press P.
      bindKey: i === 0 ? input.KEY.P : undefined,
      onClick: () => {
        clicks++;
        say(`${text} clicked`);
      },
    });
    app.world.addChild(button, 2);
    return button;
  });

  // Hand the keyboard / gamepad to the menu: arrows move the focus, Enter or Space presses.
  // Click the view first in the full view so the iframe has the keys.
  (buttons[0] as UITextButton).focus();

  // The card walks the focus by code; the ring and the bounce show where it is.
  let n = 0;
  timer.setInterval(() => {
    n++;
    (buttons[n % buttons.length] as UITextButton).focus();
    say(`focus on ${labels[n % labels.length]}; focusOwner: ${UIBaseElement.focusOwner ? 'set' : 'none'}`);
  }, 1000);
  say('arrows + Enter, or press P');
});
