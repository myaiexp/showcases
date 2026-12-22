// Tests for which machines may run the whole-site build
import { describe, expect, it } from 'vitest';
import { buildRefusal } from './build-guard.ts';

const GB = 1024 ** 3;

describe('buildRefusal', () => {
  it('refuses a build on a small machine, naming the command to use', () => {
    expect(buildRefusal('build', 16 * GB, {})).toContain('build-lock --check --no-local vite build');
  });
  it('lets a large machine build', () => {
    expect(buildRefusal('build', 30 * GB, {})).toBeNull();
  });
  it('never touches the dev server or vitest', () => {
    expect(buildRefusal('serve', 16 * GB, {})).toBeNull();
  });
  it('refuses a small offload host too', () => {
    expect(buildRefusal('build', 16 * GB, { HELM_OFFLOAD: '1' })).not.toBeNull();
  });
  it.each([{ CI: 'true' }, { SHOWCASES_BUILD_HERE: '1' }])('lets %j build anywhere', (env) => {
    expect(buildRefusal('build', 8 * GB, env)).toBeNull();
  });
});
