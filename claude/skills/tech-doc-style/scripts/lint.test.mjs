import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lint } from './lint.mjs';

const hard = (src, o) => lint(src, o).hard.map(h => h.rule);
const soft = (src, o) => lint(src, o).soft.map(s => s.rule);
const README = '# App\n\nServes orders over HTTP.\n\n## Quick start\n\n```bash\nmake run\n```\n';

test('a clean README has no findings', () => {
  const r = lint(README, { file: 'x/README.md' });
  assert.deepEqual([r.type, r.hard, r.soft], ['readme', [], []]);
});

test('each HARD rule fires', () => {
  const cases = {
    'em-dash': 'The queue — one node.', noise: 'Source: the build folder.',
    'bold-label': '- **Owner:** Platform team', 'to-verify': 'Expiry is 30 days (TO VERIFY).',
  };
  for (const [rule, src] of Object.entries(cases)) assert.deepEqual(hard(src), [rule]);
  assert.deepEqual(hard('| a |\n|---|\n| **Tier**: one |\n'), ['bold-label']);
  assert.deepEqual(hard('Written by Claude.'), ['noise']);
});

test('code is exempt, including nested and indented fences', () => {
  assert.deepEqual(hard('Use `a — b`.\n\n````md\n```\nx — y\n```\nz — z\n````\n\n1. Run:\n\n     ```\n     a — b\n     ```\n'), []);
});

test('soft rules report without failing', () => {
  const long = 'Word ' + 'word '.repeat(31) + 'end.';
  assert.deepEqual(soft('## Overview\n\nIt may simply work. ' + long).sort(), ['filler', 'heading', 'hedge', 'long-sentence']);
  assert.deepEqual(soft(README + '\npad.\n'.repeat(301), { type: 'readme' }), ['words']);
  assert.deepEqual(soft('# App\n\n- a\n', { type: 'readme' }), ['shape', 'shape']);
});

test('type comes from the file name or opening line', () => {
  assert.equal(lint('# Restart\n\nUse this when it stalls.\n').type, 'usage');
  assert.equal(lint('Text.', { file: 'docs/design.md' }).type, 'doc');
  assert.equal(lint('# Notes\n\nText.\n', { file: 'docs/notes.md' }).type, 'doc');
  assert.equal(lint(README, { file: 'README.md', type: 'doc' }).type, 'doc');
});

test('lint:off skips the page, unless it is in code', () => {
  assert.equal(lint('a — b\n<!-- lint:off -->').skipped, true);
  assert.deepEqual(hard('a — b `<!-- lint:off -->`'), ['em-dash']);
});

test('CLI rejects bad arguments', () => {
  const cli = fileURLToPath(new URL('./lint.mjs', import.meta.url));
  for (const a of [[], ['--type', 'wiki', 'x.md'], ['--json', 'x.md']]) assert.equal(spawnSync('node', [cli, ...a]).status, 2);
});

test('CLI runs through a symlinked skill folder', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lint-'));
  try {
    symlinkSync(fileURLToPath(new URL('.', import.meta.url)), join(dir, 'scripts'));
    assert.equal(spawnSync('node', [join(dir, 'scripts', 'lint.mjs')]).status, 2);
  } finally { rmSync(dir, { recursive: true }); }
});
