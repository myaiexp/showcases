// An arena scoreboard: scores that jump by 1, 2 or 3, a game clock and a 24-second shot clock
import 'number-flow';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import './style.css';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The game simulates itself; score a basket for either side with the buttons.' });
  const board = document.createElement('div');
  board.className = 'board';
  board.style.fontSize = stage.preview ? '11px' : '20px';
  stage.root.append(board);

  const team = (name: string, side: string) => {
    const box = document.createElement('div');
    box.className = `team ${side}`;
    const label = document.createElement('div');
    label.className = 'name';
    label.textContent = name;
    const score = document.createElement('number-flow');
    score.className = 'score';
    // Three places from the start, so 99 → 101 doesn't change the width.
    score.format = { minimumIntegerDigits: 3 };
    box.append(label, score);
    return { box, score, points: 96 };
  };
  const home = team('HOME', 'home');
  const away = team('AWAY', 'away');

  const middle = document.createElement('div');
  middle.className = 'middle';
  const minutes = document.createElement('number-flow');
  const seconds = document.createElement('number-flow');
  for (const flow of [minutes, seconds]) {
    flow.className = 'clock';
    flow.format = { minimumIntegerDigits: 2 };
    flow.trend = -1;
  }
  // The tens of seconds only go 5..0, so :00 → :59 is a single step down.
  seconds.digits = { 1: { max: 5 } };
  const clock = document.createElement('div');
  clock.className = 'clock-row';
  const colon = document.createElement('span');
  colon.textContent = ':';
  clock.append(minutes, colon, seconds);

  const shot = document.createElement('number-flow');
  shot.className = 'shot';
  shot.trend = -1;
  middle.append(clock, shot);
  board.append(home.box, middle, away.box);

  let gameClock = 2 * 60 + 14;
  let shotClock = 24;
  home.score.update(home.points);
  away.score.update(away.points);
  minutes.update(Math.floor(gameClock / 60));
  seconds.update(gameClock % 60);
  shot.update(shotClock);

  const score = (side: typeof home, points: number) => {
    side.points += points;
    side.score.update(side.points);
    side.box.animate([{ background: '#2a3a63' }, { background: '#1a1f2a' }], { duration: 900 });
    shotClock = 24;
    shot.update(shotClock);
    stage.say(`${side === home ? 'Home' : 'Away'} scores ${points}`);
  };

  stage.every(1000, () => {
    gameClock = gameClock > 0 ? gameClock - 1 : 12 * 60;
    shotClock = shotClock > 0 ? shotClock - 1 : 24;
    minutes.update(Math.floor(gameClock / 60));
    seconds.update(gameClock % 60);
    shot.update(shotClock);
    if (Math.random() < 0.28) score(Math.random() < 0.5 ? home : away, [1, 2, 2, 3][Math.floor(Math.random() * 4)]!);
  });
  stage.button('Home +2', { onClick: () => score(home, 2) });
  stage.button('Home +3', { onClick: () => score(home, 3) });
  stage.button('Away +2', { onClick: () => score(away, 2) });
  stage.button('Away +3', { onClick: () => score(away, 3) });

  return stage.dispose;
};

export default mount;
