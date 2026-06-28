import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, copyFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

test('CLI emits valid JSON', () => {
  const r = spawnSync(process.execPath, ['bin/readme-badge-maker.js', 'examples/package.json', '--format', 'json'], { encoding: 'utf8' });
  assert.equal(r.status, 0);
  assert.ok(JSON.parse(r.stdout).badges.length >= 3);
});

test('CLI writes README badges', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'badge-maker-'));
  copyFileSync('examples/package.json', path.join(dir, 'package.json'));
  copyFileSync('examples/README.md', path.join(dir, 'README.md'));
  const r = spawnSync(process.execPath, [path.resolve('bin/readme-badge-maker.js'), dir, '--write-readme'], { encoding: 'utf8' });
  assert.equal(r.status, 0);
  assert.match(readFileSync(path.join(dir, 'README.md'), 'utf8'), /readme-badge-maker:start/);
});
