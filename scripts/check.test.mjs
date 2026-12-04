import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { checkSite } from './check.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const fx = (name) => path.join(here, 'fixtures', name);

test('good site passes', () => assert.deepEqual(checkSite(fx('good')), []));

test('page in navigation without a file', () =>
  assert.ok(checkSite(fx('missing-file')).includes('get-started/install: listed in docs.json but get-started/install.mdx is missing')));

test('orphan page', () => assert.ok(checkSite(fx('orphan')).includes('orphan.mdx: not in docs.json navigation')));

test('missing proof', () => assert.ok(checkSite(fx('no-proof')).includes('index.mdx: missing proof')));

test('unknown proof level', () => assert.ok(checkSite(fx('bad-level')).includes("index.mdx: unknown proof level 'guess'")));

test('steps need more than code', () =>
  assert.ok(checkSite(fx('code-steps')).includes('index.mdx: steps need more than code')));

test('bad proofVersion', () =>
  assert.ok(checkSite(fx('bad-version')).includes("index.mdx: proofVersion '0.5.265' is not vX.Y.Z")));

test('forbidden word', () =>
  assert.ok(checkSite(fx('forbidden')).includes("index.mdx: forbidden text 'without any problem'")));

test('private word given by the caller', () =>
  assert.ok(checkSite(fx('private-word'), ['secret-box']).includes("index.mdx: forbidden text 'secret-box'")));

test('private word not given passes', () => assert.deepEqual(checkSite(fx('private-word')), []));

test('upstream name on the switch page', () =>
  assert.ok(checkSite(fx('switch-names')).includes("get-started/switch-from-casaos.mdx: forbidden text 'icewhale'")));

test('upstream name allowed elsewhere', () => assert.deepEqual(checkSite(fx('icewhale-elsewhere')), []));

test('pages waiting in pending/ are neither checked nor orphans', () => assert.deepEqual(checkSite(fx('pending-skipped')), []));
