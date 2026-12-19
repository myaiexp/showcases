// The card's script: the story plays while one timer edits it
import type { Live } from '../../shared/live.ts';
import type { Story } from './story.ts';

/** One edit every few seconds; the sequence ends where it began. Returns nothing: the timer belongs to `live`. */
export function runPreview(live: Live, story: Story): void {
  const first = story.slides().map((s) => s.id);
  let added: string | undefined;
  const indexOf = (id: string): number => story.slides().findIndex((s) => s.id === id);

  const steps: (() => void)[] = [
    () => story.move(indexOf(first[1]!), 3),
    () => story.setTransition(first[2]!, 'slide'),
    () => void (added = story.add('quote', first[0])?.id),
    () => added && story.remove(added),
    () => story.move(indexOf(first[1]!), 1),
    () => story.setTransition(first[2]!, 'zoom'),
    () => story.playTo(first[3]!),
  ];
  let at = 0;
  live.every(2.3, () => {
    // After the last slide, or a playTo, the timeline waits: start it again.
    if (!story.isPlaying()) story.play();
    steps[at++ % steps.length]!();
  });
}
