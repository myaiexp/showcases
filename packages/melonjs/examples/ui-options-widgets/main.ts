// UICheckbox, a radio group and UISlider: setting a value from code does not call onChange
import { Application, timer, UICheckbox, UIPanel, UISlider } from 'melonjs';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#101a2e' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#101a2e');

  const FONT = { fontSize: 16, labelFillStyle: 'white' };
  const menu = new UIPanel(150, 24, {
    width: 340, height: 100, fillColor: '#0a1526', borderColor: 'rgba(130, 200, 240, 0.55)', borderWidth: 2, radius: 12,
    title: 'OPTIONS', titleFontSize: 20, layout: 'column', padding: 16, gap: 12, align: 'stretch', autoSize: true,
  });

  const log = { text: 'touch a widget' };
  const music = new UICheckbox(0, 0, { ...FONT, labelOn: 'Music ON', labelOff: 'Music OFF', checked: true, onChange: (on) => (log.text = `music ${on}`) });
  menu.addChild(music);

  // Radio buttons are checkboxes sharing a group: exactly one is checked.
  for (const level of ['Easy', 'Normal', 'Hard']) {
    menu.addChild(new UICheckbox(0, 0, { ...FONT, label: level, group: 'difficulty', checked: level === 'Normal', onChange: (on) => on && (log.text = `difficulty ${level}`) }));
  }

  const volume = new UISlider(0, 0, {
      ...FONT, label: 'Volume', showValue: true, min: 0, max: 1, step: 0.01, value: 0.6, length: 280,
      valueFormat: (_v, ratio) => `${Math.round(ratio * 100)}%`,
      onChange: (v) => (log.text = `volume ${v.toFixed(2)}`),
      onChangeEnd: () => (log.text += ' (released)'),
  });
  menu.addChild(volume);
  app.world.addChild(menu, 2);
  // Arrow keys / D-pad and Enter now drive the menu (the iframe needs focus: click it first).
  music.focus();

  // The card plays the menu itself. Writing checked / value from code changes the look only:
  // it never calls onChange, which is for the user.
  const levels = ['Easy', 'Normal', 'Hard'];
  let n = 0;
  timer.setInterval(() => {
    n++;
    music.checked = n % 3 !== 0;
    volume.value = 0.5 + Math.sin(n / 2) * 0.45;
    const group = UICheckbox.checkedIn('difficulty');
    stage.caption(`checkedIn('difficulty'): ${group?.labelOn ?? levels[1]}`);
  }, 700);
  stage.caption('UICheckbox, group, UISlider');
});
