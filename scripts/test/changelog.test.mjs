import assert from 'node:assert/strict';
import { test } from 'node:test';
import { notes, release } from '../changelog.mjs';

const INTRO = '# Changelog\n\nAbout this file.';
const DATE = '2027-01-02';

test('turns the unreleased entries into a beta', () => {
  const { text, hasChanges } = release(
    `${INTRO}\n\n## Unreleased\n\n### Fixed\n\n- B\n\n### Added\n\n- A\n\n## 0.1.0-beta.1 (2027-01-01)\n\n### Added\n\n- Old\n`,
    '0.1.0-beta.2',
    DATE,
  );

  assert.equal(
    text,
    `${INTRO}\n\n## 0.1.0-beta.2 (${DATE})\n\n### Added\n\n- A\n\n### Fixed\n\n- B\n\n## 0.1.0-beta.1 (2027-01-01)\n\n### Added\n\n- Old\n`,
  );
  assert.equal(hasChanges, true);
  assert.equal(
    notes(text, '0.1.0-beta.2'),
    '### Added\n\n- A\n\n### Fixed\n\n- B',
  );
});

test('says so when a version has no entries', () => {
  const { text, hasChanges } = release(
    `${INTRO}\n\n## Unreleased\n\n### Added\n`,
    '0.1.0-beta.0',
    DATE,
  );

  assert.equal(hasChanges, false);
  assert.equal(
    notes(text, '0.1.0-beta.0'),
    'No changes are listed for this version.',
  );
});

test('works without an unreleased section', () => {
  const { text, hasChanges } = release(
    `${INTRO}\n\n## 0.1.0-beta.0 (x)\n\n- Old\n`,
    '0.1.0-beta.1',
    DATE,
  );

  assert.equal(hasChanges, false);
  assert.equal(
    text,
    `${INTRO}\n\n## 0.1.0-beta.1 (${DATE})\n\nNo changes are listed for this version.\n\n## 0.1.0-beta.0 (x)\n\n- Old\n`,
  );
});

test('takes the betas into the full version, but no older versions', () => {
  const { text } = release(
    `${INTRO}\n\n## Unreleased\n\n### Added\n\n- C\n\n## 0.2.0-beta.1 (x)\n\nNo changes are listed for this version.\n\n## 0.2.0-beta.0 (x)\n\n### Breaking changes\n\n- B\n\n### Added\n\n- A\n\n## 0.1.0 (x)\n\n### Added\n\n- Old\n\n## 0.1.0-beta.0 (x)\n\n- Older\n`,
    '0.2.0',
    DATE,
  );

  assert.equal(
    text,
    `${INTRO}\n\n## 0.2.0 (${DATE})\n\n### Breaking changes\n\n- B\n\n### Added\n\n- C\n- A\n\n## 0.1.0 (x)\n\n### Added\n\n- Old\n\n## 0.1.0-beta.0 (x)\n\n- Older\n`,
  );
});

test('stops when the file is not as expected', () => {
  assert.throws(
    () => release('## Unreleasd\n\n- A\n', '0.1.0', DATE),
    /Unreleasd/,
  );
  assert.throws(
    () => release('## 0.1.0 (x)\n\n## Unreleased\n\n- A\n', '0.2.0', DATE),
    /at the top/,
  );
  assert.throws(
    () => release('## Unreleased\n\n## 0.1.0 (x)\n', '0.1.0', DATE),
    /already/,
  );
  assert.throws(() => notes('## Unreleased\n', '0.1.0'), /no section/);
});
