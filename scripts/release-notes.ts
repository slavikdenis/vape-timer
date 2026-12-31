/** Prints the notes for the version in package.json, made from its entry in CHANGELOG.md. */
import { readFileSync } from 'node:fs';

const VERSION_HEADING = /^## \[?v(\d+\.\d+\.\d+)\b.*$/gm;

export function releaseNotes(changelog: string, version: string, repositoryUrl: string) {
  const headings = [...changelog.matchAll(VERSION_HEADING)];
  const index = headings.findIndex(([, found]) => found === version);
  if (index === -1) throw new Error(`CHANGELOG.md has no entry for v${version}`);

  const [heading, previous] = [headings[index], headings.at(index + 1)];
  const entry = changelog.slice(heading.index + heading[0].length, previous?.index).trim();
  // a release page shows every line break, so lines wrapped in the changelog are joined
  const notes = entry.replaceAll(/\n {2}(?=\S)/g, ' ');
  const link = previous && `**All changes:** ${repositoryUrl}/compare/v${previous[1]}...v${version}`;

  return `${[notes, link].filter(Boolean).join('\n\n')}\n`;
}

if (import.meta.main) {
  const { version } = JSON.parse(readFileSync('package.json', 'utf8')) as { version: string };
  const { GITHUB_SERVER_URL = 'https://github.com', GITHUB_REPOSITORY = 'slavikdenis/vape-timer' } =
    process.env;
  const notes = releaseNotes(
    readFileSync('CHANGELOG.md', 'utf8'),
    version,
    `${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}`,
  );
  process.stdout.write(notes);
}
