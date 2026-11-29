// Live editor: the composition's source in a textarea; every pause in typing replays it
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  await stage.play(composition);

  if (stage.preview) {
    // A card edits the source itself: three versions of the title, colour and ring.
    const edits: [string, string][] = [
      ['Edit me', 'Hello, HTML'],
      ['#f97316', '#22d3ee'],
      ['#0f172a', '#3b0764'],
    ];
    let source = composition;
    let step = 0;
    stage.every(3200, () => {
      const [from, to] = edits[step % edits.length]!;
      source = step % (edits.length * 2) < edits.length ? source.replace(from, to) : source.replace(to, from);
      step++;
      void stage.play(source);
    });
    return stage.dispose;
  }

  const editor = document.createElement('textarea');
  editor.value = composition;
  editor.spellcheck = false;
  editor.style.cssText =
    'align-self:stretch;height:320px;font:13px/1.45 ui-monospace,monospace;background:var(--bg-surface);color:var(--fg-1);border:1px solid var(--fg-3);border-radius:6px;padding:8px';
  stage.box.append(editor);

  // Reload 600 ms after the last keystroke; a broken composition shows the player's error.
  let pending = 0;
  editor.addEventListener('input', () => {
    clearTimeout(pending);
    pending = window.setTimeout(() => {
      stage.say('reloading…');
      void stage.play(editor.value).then(
        (p) => stage.listen(p, 'ready', () => stage.say(`ready: ${p.duration} s`)),
        (err: Error) => stage.say(err.message, 'warn'),
      );
    }, 600);
  });
  stage.onDispose(() => clearTimeout(pending));
  stage.say('Change "Edit me", a colour or a duration below.');
  return stage.dispose;
};

export default mount;
