// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { version } from '../package.json';
import { releaseNotes } from './release-notes.ts';

const changelog = `# Changelog

## [v2.1.0](https://example.com) - 2027-02-01

### Added

- A long line that was wrapped
  in the changelog.
- Another one.

## [v2.0.10](https://example.com) - 2027-01-02

- Ten.

## v1.0.0 - 2023-06-18

- First.
`;

describe('releaseNotes', () => {
  it('takes the entry of the version, joins wrapped lines and links the changes', () => {
    expect(releaseNotes(changelog, '2.1.0', 'https://github.com/me/app')).toBe(`### Added

- A long line that was wrapped in the changelog.
- Another one.

**All changes:** https://github.com/me/app/compare/v2.0.10...v2.1.0
`);
  });

  it('has no link for the very first version', () => {
    expect(releaseNotes(changelog, '1.0.0', 'https://github.com/me/app')).toBe('- First.\n');
  });

  it.each(['2.0.1', '3.0.0'])('refuses version %s, which has no entry', (missing) => {
    expect(() => releaseNotes(changelog, missing, '')).toThrow(`CHANGELOG.md has no entry for v${missing}`);
  });

  it('finds an entry for the current version, so it can be released', () => {
    expect(releaseNotes(readFileSync('CHANGELOG.md', 'utf8'), version, '')).not.toBe('');
  });
});
