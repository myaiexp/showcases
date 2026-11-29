// Many players: one film in a grid of players, each at its own rate, idling cheaply when paused
import type { Mount } from '@/types.ts';
import { button } from '../../shared/controls.ts';
import { createStage, type HyperframesPlayer } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const rates = stage.preview ? [1, 2] : [0.5, 1, 1.5, 2];
  const grid = document.createElement('div');
  // Full view: a 2 × 2 grid; card: two players stacked.
  grid.style.cssText = `display:grid;grid-template-columns:repeat(${stage.preview ? 1 : 2},1fr);gap:${stage.preview ? 2 : 10}px;width:100%;height:100%`;
  stage.screen.style.background = 'transparent';
  stage.screen.append(grid);

  const players: HyperframesPlayer[] = [];
  for (const rate of rates) {
    const cell = document.createElement('div');
    cell.style.cssText = 'aspect-ratio:16/9;position:relative';
    grid.append(cell);
    // low-power-idle: a paused player checks in once a second instead of every 80 ms.
    const attrs = { 'playback-rate': String(rate), 'low-power-idle': '', 'disable-fullscreen': '' };
    players.push(await stage.play(composition, { parent: cell, attrs }));
  }
  stage.screen.style.aspectRatio = stage.preview ? '8 / 9' : '16 / 9';
  stage.say(`${players.length} players · rates ${rates.join('×, ')}×`);

  button(stage, 'Pause all', () => players.forEach((p) => p.pause()));
  button(stage, 'Play all', () => players.forEach((p) => p.play()));
  button(stage, 'Seek all to 3 s', () => players.forEach((p) => p.seek(3, { keepPlaying: true })));
  return stage.dispose;
};

export default mount;
