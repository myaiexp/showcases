// Tests for the starter shared/stage.ts and traps.md that new-package writes
import { describe, expect, it } from 'vitest';
import { starterStage, starterTraps } from './starter.ts';

describe('starterStage', () => {
  const src = starterStage('my-lib');
  it('is a short file with a one-line header', () => {
    expect(src.split('\n').length).toBeLessThan(80);
    expect(src.split('\n')[0]).toMatch(/^\/\/ \S/);
  });
  it('composes the shared stage modules rather than copying them', () => {
    for (const call of ['createLifecycle(', 'createScene(', 'createChrome(', 'createOwnership<', 'boundControls(']) {
      expect(src, call).toContain(call);
    }
    expect(src).not.toMatch(/cssText|createElement|controls\.button/);
  });
  it('defines every stage member', () => {
    // Timers and disposal come from the lifecycle; the controls from boundControls.
    expect(src).toContain('extends Lifecycle, BoundControls');
    expect(src).toContain('...life,');
    for (const member of ['root', 'bar', 'width', 'height', 'preview', 'disposed', 'own', 'say']) {
      expect(src, member).toMatch(new RegExp(`\\b${member}\\b`));
    }
  });
});

describe('starterTraps', () => {
  it('names the library and invites additions', () => {
    expect(starterTraps('my-lib')).toMatch(/^# my-lib traps/);
  });
});
