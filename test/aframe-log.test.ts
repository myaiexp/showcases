// Tests the A-Frame gallery's showStatus (caption, readout) and createLog's board lookup
import { describe, expect, it } from 'vitest';
import type { Stage } from '../packages/aframe/shared/frame.ts';
import { createLog, showStatus } from '../packages/aframe/shared/log.ts';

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

describe('createLog', () => {
  /** A stage whose scene holds one board, #board, that records what is written on it. */
  function boardStage() {
    const written: unknown[][] = [];
    const board = { setAttribute: (...args: unknown[]) => void written.push(args) };
    const { stage } = fakeStage(true);
    Object.assign(stage, { scene: { querySelector: (sel: string) => (sel === '#board' ? board : null) } });
    return { stage, written };
  }

  it('writes its lines on the board its selector names', () => {
    const { stage, written } = boardStage();
    const log = createLog(stage, { board: '#board' });
    log('one');
    log('two');
    expect(written).toEqual([
      ['text', 'value', 'one'],
      ['text', 'value', 'one\ntwo'],
    ]);
  });

  it('throws, naming the selector, when the scene has no such board', () => {
    expect(() => createLog(boardStage().stage, { board: '#bord' })).toThrow('No entity matches #bord');
  });
});
