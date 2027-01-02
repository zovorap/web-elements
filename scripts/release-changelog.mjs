// Prepares CHANGELOG.md for the version in package.json. `npm version` runs it before it makes its commit.
// With `notes`, it only prints the entries of that version.
import { readFileSync, writeFileSync } from 'node:fs';
import { notes, release } from './changelog.mjs';

const FILE = 'CHANGELOG.md';

const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
const changelog = readFileSync(FILE, 'utf8');

if (process.argv[2] === 'notes') {
  console.log(notes(changelog, version));
} else {
  const today = new Date().toISOString().slice(0, 10);
  const { text, hasChanges } = release(changelog, version, today);
  writeFileSync(FILE, text);

  // GitHub shows a line like this as a warning on the page of the run.
  if (!hasChanges) {
    console.log(
      `::warning::${FILE} had nothing under "Unreleased", so ${version} lists no changes.`,
    );
  }
}
