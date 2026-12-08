// A car odometer: boxed digits that roll through every number in between, tenths in red
import 'number-flow';
// The docs import continuous from 'number-flow'; in 0.6.2 only this subpath's types include it.
import { continuous } from 'number-flow/plugins';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Every second the car covers a few more kilometres.' });
  const dash = document.createElement('div');
  dash.className = 'dash';
  dash.style.fontSize = stage.preview ? '26px' : '52px';
  stage.root.append(dash);

  const total = document.createElement('number-flow');
  total.className = 'total';
  // Six fixed digits and no thousands separator, like the counter in a dashboard.
  total.format = { minimumIntegerDigits: 6, useGrouping: false, maximumFractionDigits: 0 };
  total.numberSuffix = ' km';
  // continuous: when 099 becomes 102, the units digit rolls past 100 and 101 on the way.
  total.plugins = [continuous];
  total.trend = 1;
  total.spinTiming = { duration: 1100, easing: 'ease-in-out' };

  const trip = document.createElement('number-flow');
  trip.className = 'trip';
  trip.format = { minimumIntegerDigits: 3, minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: false };
  trip.numberPrefix = 'TRIP ';
  trip.plugins = [continuous];
  trip.trend = 1;
  trip.spinTiming = { duration: 1100, easing: 'ease-in-out' };

  dash.append(total, trip);

  let km = 48_997.6;
  let tripKm = 96.4;
  total.update(Math.floor(km));
  trip.update(tripKm);

  let speed = 2.2;
  const drive = () => {
    speed = Math.min(6, Math.max(0.6, speed + (Math.random() - 0.5) * 1.5));
    km += speed;
    tripKm = (tripKm + speed) % 1000;
    total.update(Math.floor(km));
    trip.update(Math.round(tripKm * 10) / 10);
    stage.say(`${speed.toFixed(1)} km since the last tick`);
  };
  stage.every(1400, drive);
  stage.button('Reset trip', { onClick: () => ((tripKm = 0), trip.update(0)) });

  return stage.dispose;
};

export default mount;
