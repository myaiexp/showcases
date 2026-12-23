// Tests the A-Frame gallery's showStatus: caption everywhere, readout only where there is one
import { describe, expect, it } from 'vitest';
import type { Stage } from '../packages/aframe/shared/frame.ts';
import { showStatus } from '../packages/aframe/shared/log.ts';

/** A stage with only what showStatus uses; a card's readout() is null. */
function fakeStage(preview: boolean) {
  const out = { textContent: '' };
  const shown = { caption: '', out };
  const stage = {
    readout: () => (preview ? null : out),
    caption: (text: string) => void (shown.caption = text),
  } as unknown as Stage;
  return { stage, shown };
}

describe('showStatus', () => {
  it('puts the text in the caption and the readout', () => {
    const { stage, shown } = fakeStage(false);
    showStatus(stage, 'hits: 2');
    expect(shown.caption).toBe('hits: 2');
    expect(shown.out.textContent).toBe('hits: 2');
  });

  it('takes a shorter caption for a longer readout', () => {
    const { stage, shown } = fakeStage(false);
    showStatus(stage, 'step 1\nx = 3', 'step 1');
    expect(shown.caption).toBe('step 1');
    expect(shown.out.textContent).toBe('step 1\nx = 3');
  });

  it('sets only the caption in a card', () => {
    const { stage, shown } = fakeStage(true);
    showStatus(stage, 'hits: 2');
    expect(shown.caption).toBe('hits: 2');
    expect(shown.out.textContent).toBe('');
  });
});
