// Scenes: the runtime's scene list, from the scenes event, as chapter buttons
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

interface Scene {
  id: string;
  start: number;
  duration: number;
}

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const player = await stage.play(composition);
  const chapters = document.createElement('div');
  chapters.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;justify-content:center';
  if (!stage.preview) stage.box.append(chapters);

  const show = (scenes: Scene[]): void => {
    stage.say(scenes.map((s) => `${s.id} ${s.start}–${s.start + s.duration} s`).join(' · ') || 'no scenes reported');
    chapters.replaceChildren(
      ...scenes.map((s) => {
        const b = document.createElement('button');
        b.className = 'btn';
        b.textContent = `${s.id} (${s.start} s)`;
        b.addEventListener('click', () => player.seek(s.start, { keepPlaying: true }));
        return b;
      }),
    );
  };
  // The runtime reports its scenes once it knows the timeline; `player.scenes` keeps the last list.
  stage.listen(player, 'scenes', (e) => show((e.detail as { scenes: Scene[] }).scenes));
  stage.listen(player, 'ready', () => show(player.scenes));
  return stage.dispose;
};

export default mount;
