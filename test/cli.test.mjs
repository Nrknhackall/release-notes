import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFile, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateNotes } from '../src/cli.mjs';

test('groups conventional commit subjects into release sections', () => {
  const commits = 'a1b2 feat: add search\nc3d4 fix(api): handle timeout\ne5f6 chore: update lockfile';

  assert.equal(
    generateNotes(commits),
    '## Features\n- add search\n\n## Fixes\n- handle timeout\n\n## Maintenance\n- update lockfile',
  );
});

test('puts exclamation-mark commits in the breaking changes section', () => {
  const commits = [
    'a1b2 feat!: remove the old API',
    'c3d4 feat: add search',
    'e5f6 fix(api)!: change the response shape',
  ].join('\n');

  assert.equal(
    generateNotes(commits),
    '## Breaking Changes\n- remove the old API\n- change the response shape\n\n## Features\n- add search',
  );
});

test('keeps unknown commit types in Other', () => {
  assert.equal(generateNotes('a1b2 refactor: simplify parsing'), '## Other\n- simplify parsing');
});

test('CLI reads stdin and file paths when its script path contains spaces', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'release notes '));
  const cliPath = join(directory, 'release notes cli.mjs');
  const inputPath = join(directory, 'commit log.txt');
  const input = 'a1b2 feat!: remove the old API\n';
  const expected = '## Breaking Changes\n- remove the old API\n';

  try {
    await copyFile(fileURLToPath(new URL('../src/cli.mjs', import.meta.url)), cliPath);
    await writeFile(inputPath, input);

    const stdinResult = spawnSync(process.execPath, [cliPath], { encoding: 'utf8', input });
    const fileResult = spawnSync(process.execPath, [cliPath, inputPath], { encoding: 'utf8' });

    assert.equal(stdinResult.status, 0, stdinResult.stderr);
    assert.equal(stdinResult.stdout, expected);
    assert.equal(fileResult.status, 0, fileResult.stderr);
    assert.equal(fileResult.stdout, expected);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
