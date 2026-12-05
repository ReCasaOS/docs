import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boldLabels, missingLabels, releasesBehind } from './drift.mjs';

test('bold labels outside code blocks', () => {
  const page = '---\ntitle: "x"\n---\nClick **Save**, then **Back up now**.\n```bash\necho **not this**\n```\nAnd `**nor this**`.';
  assert.deepEqual(boldLabels(page), ['Save', 'Back up now']);
});

test('a label the dashboard no longer shows is missing; one it shows, or one ignored, is not', () => {
  const values = ['Save', 'Backups to keep here', 'Hidden for {name}'];
  assert.deepEqual(missingLabels(['Save', 'Keep backups', 'Hidden for {name}', 'Your data is not lost.'], values, ['Your data is not lost.']), ['Keep backups']);
});

test('a release number in bold is not a label', () => {
  assert.deepEqual(missingLabels(['v0.5.275', 'Keep backups'], ['Save'], []), ['Keep backups']);
});

test('a label found inside a longer string still counts as shown', () => {
  assert.deepEqual(missingLabels(['Update now'], ['Update now · v0.5.300'], []), []);
});

test('releases behind compares the last number of two tags', () => {
  assert.equal(releasesBehind('v0.5.265', 'v0.5.300'), 35);
  assert.equal(releasesBehind('v0.5.300', 'v0.5.300'), 0);
});
