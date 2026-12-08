// Subscribe to the loader's events instead of the removed loader.onProgress property
import { Application, event, loader, Sprite, Stage, state, Text } from 'melonjs';
import { blockImage, crateImage, discImage, heroSheet } from '../../shared/art-hero.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  const readout = stage.readout();
  const log: string[] = [];

  const onProgress = (progress: number, resource: unknown): void => {
    log.push(`LOADER_PROGRESS ${Math.round(progress * 100)}% ${typeof resource === 'string' ? resource : ''}`);
    if (readout) readout.textContent = log.slice(-6).join('\n');
  };
  event.on(event.LOADER_PROGRESS, onProgress);
  stage.onDispose(() => event.off(event.LOADER_PROGRESS, onProgress));
  // once(): a later preload or bundle load emits LOADER_COMPLETE again.
  event.once(event.LOADER_COMPLETE, () => {
    log.push('LOADER_COMPLETE');
    if (readout) readout.textContent = log.slice(-6).join('\n');
  });

  const assets = [
    { name: 'hero', type: 'image', src: heroSheet().toDataURL() },
    { name: 'crate', type: 'image', src: crateImage(48).toDataURL() },
    { name: 'disc', type: 'image', src: discImage(24, '#ffd34d').toDataURL() },
    { name: 'block', type: 'image', src: blockImage(96, 32, '#3b5b86').toDataURL() },
  ] as const;
  await loader.preload(assets.map((a) => ({ ...a })));

  class Done extends Stage {
    override onResetEvent(game: Application): void {
      assets.slice(1).forEach((a, i) => game.world.addChild(new Sprite(120 + i * 120, 120, { image: a.name }), 1));
      game.world.addChild(new Text(240, 40, { font: 'Arial', size: 22, fillStyle: '#fff', textAlign: 'center', textBaseline: 'middle', text: 'all assets loaded' }), 2);
    }
  }
  state.set(state.PLAY, new Done());
  state.change(state.PLAY);
  stage.caption('four images preloaded; the read-out is the event log');
});
