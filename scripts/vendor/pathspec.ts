// Git-style glob pathspec matching for vendor-docs exclude paths, done in JS
//
// git 2.43's ls-files drops matches when ':(exclude,glob)' pathspecs sit beside an include
// (a sibling glob include, or a plain path under a dot directory), so excludes are applied
// here instead. Semantics follow git's ':(glob)' magic: '*' and '?' stay within one path
// segment, '**/' spans zero or more directories, a trailing '/**' everything inside, dots
// are not special, and a wildcard-free pattern naming a directory matches everything under
// it (a pattern with wildcards must match the whole path).

function toRegExpSource(glob: string): string {
  let out = '';
  for (let i = 0; i < glob.length; i++) {
    const c = glob.charAt(i);
    if (c === '*' && glob[i + 1] === '*') {
      const atStart = i === 0 || glob[i - 1] === '/';
      const atEnd = i + 2 === glob.length || glob[i + 2] === '/';
      if (atStart && atEnd) {
        if (i + 2 === glob.length) out += '.*';
        else out += '(?:.*/)?';
        i += 2; // also consumes the '/' after '**' (or runs past the end)
        continue;
      }
      // '**' inside a segment acts as two '*'
      out += '[^/]*';
      i += 1;
    } else if (c === '*') out += '[^/]*';
    else if (c === '?') out += '[^/]';
    else if (c === '[') {
      const close = glob.indexOf(']', i + 2);
      if (close === -1) out += '\\[';
      else {
        let body = glob.slice(i + 1, close);
        if (body.startsWith('!')) body = `^${body.slice(1)}`;
        out += `[${body.replace(/\\/g, '\\\\')}]`;
        i = close;
      }
    } else out += c.replace(/[.+^${}()|\\\]]/g, '\\$&');
  }
  return out;
}

/** Compiles a git glob pathspec into a matcher for repo-relative file paths. */
export function pathspecMatcher(glob: string): (file: string) => boolean {
  const trimmed = glob.replace(/\/+$/, '');
  // Like git, only a wildcard-free pattern matches as a directory prefix.
  const under = /[*?[]/.test(trimmed) ? '' : '(?:/.*)?';
  const re = new RegExp(`^${toRegExpSource(trimmed)}${under}$`);
  return (file) => re.test(file);
}

/** Drops every file that any of the exclude globs matches. */
export function withoutExcluded(files: readonly string[], excludes: readonly string[]): string[] {
  const matchers = excludes.map(pathspecMatcher);
  return files.filter((f) => !matchers.some((m) => m(f)));
}
