// A thermostat: setpoint in half degrees, an outdoor reading crossing zero, °C or °F
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

type Unit = 'celsius' | 'fahrenheit';
const toUnit = (c: number, unit: Unit) => (unit === 'celsius' ? c : c * 1.8 + 32);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Adjust the setpoint; the outdoor reading drifts across freezing.' });
  const dial = document.createElement('div');
  dial.className = 'dial';
  dial.style.fontSize = stage.preview ? '10px' : '18px';
  stage.root.append(dial);

  const caption = document.createElement('div');
  caption.className = 'mode';
  const setpoint = document.createElement('number-flow');
  setpoint.className = 'setpoint';
  const outdoor = document.createElement('number-flow');
  outdoor.className = 'outdoor';
  outdoor.numberPrefix = 'outside ';
  dial.append(caption, setpoint, outdoor);

  let unit: Unit = 'celsius';
  const formats = () => {
    // New objects on every unit change, so each flow rebuilds its Intl.NumberFormat.
    setpoint.format = { style: 'unit', unit, minimumFractionDigits: 1, maximumFractionDigits: 1 };
    // exceptZero: "+2 °C" and "−3 °C" but a plain "0 °C"; the sign fades in and out.
    outdoor.format = { style: 'unit', unit, signDisplay: 'exceptZero', maximumFractionDigits: 0 };
  };
  formats();

  let target = 21;
  let outside = 2;
  let room = 19.5;
  const show = () => {
    setpoint.update(toUnit(target, unit));
    outdoor.update(Math.round(toUnit(outside, unit)));
    const heating = room < target - 0.2;
    const cooling = room > target + 0.2;
    dial.dataset.mode = heating ? 'heat' : cooling ? 'cool' : 'idle';
    caption.textContent = heating ? 'Heating' : cooling ? 'Cooling' : 'Holding';
  };
  show();

  stage.every(1500, (i) => {
    outside += Math.round((Math.random() - 0.5) * 4);
    outside = Math.max(-9, Math.min(8, outside));
    room += Math.sign(target - room) * 0.5;
    if (stage.preview && i % 4 === 3) target = [18.5, 21, 23.5, 20][(i >> 2) % 4]!;
    show();
  });

  const nudge = (d: number) => {
    target = Math.max(10, Math.min(30, target + d));
    show();
  };
  stage.button('−0.5°', { onClick: () => nudge(-0.5) });
  stage.button('+0.5°', { onClick: () => nudge(0.5) });
  stage.select('Unit', {
    options: [
      { value: 'celsius' as Unit, label: '°C' },
      { value: 'fahrenheit' as Unit, label: '°F' },
    ],
    value: unit,
    onChange: (u) => {
      unit = u;
      formats();
      show();
    },
  });
  stage.say('style: unit (celsius or fahrenheit), signDisplay: exceptZero outside');

  return stage.dispose;
};

export default mount;
