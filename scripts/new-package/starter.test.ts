// Tests for the starter shared/stage.ts and traps.md that new-package writes
import { describe, expect, it } from 'vitest';
import { classPrefix, starterStage, starterTraps } from './starter.ts';

describe('classPrefix', () => {
  it('takes word initials, or two letters of a one-word slug', () => {
    expect(classPrefix('force-graph')).toBe('fg');
    expect(classPrefix('zod')).toBe('zo');
    expect(classPrefix('3d-force-graph')).toBe('3fg');
  });
});

describe('starterStage', () => {
  const src = starterStage('my-lib', 'my-lib');
  it('is a short file with a one-line header', () => {
    expect(src.split('\n').length).toBeLessThan(80);
    expect(src.split('\n')[0]).toMatch(/^\/\/ \S/);
  });
  it('composes the shared core', () => {
    expect(src).toContain('createLifecycle(');
    expect(src).toContain("from '@/stage/lifecycle.ts'");
    expect(src).toContain("from '@/ui/controls.ts'");
    expect(src).toContain('ml-wrap');
  });
  it('defines every stage member', () => {
    // signal, every, after, wait, frame, play, onDispose and dispose come from the lifecycle.
    expect(src).toContain('extends Lifecycle');
    expect(src).toContain('...life,');
    for (const member of ['root', 'bar', 'preview', 'disposed', 'own', 'say', 'button', 'slider', 'toggle', 'select']) {
      expect(src, member).toMatch(new RegExp(`\\b${member}\\b`));
    }
  });
});

describe('starterTraps', () => {
  it('names the library and invites additions', () => {
    expect(starterTraps('my-lib')).toMatch(/^# my-lib traps/);
  });
});
