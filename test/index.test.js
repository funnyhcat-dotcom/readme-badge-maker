import test from 'node:test';
import assert from 'node:assert/strict';
import { generateBadges, formatBadges, inferRepo, injectBadges } from '../src/index.js';

const pkg = { name: 'demo-tool', license: 'MIT', engines: { node: '>=18' }, repository: { url: 'git+https://github.com/acme/demo-tool.git' } };

test('infers GitHub repo from package metadata', () => {
  assert.deepEqual(inferRepo(pkg), { owner: 'acme', repo: 'demo-tool' });
});

test('generates minimal badges', () => {
  const result = generateBadges(pkg);
  assert.ok(result.badges.some(b => b.key === 'npm'));
  assert.ok(result.badges.some(b => b.key === 'license'));
  assert.ok(result.badges.some(b => b.key === 'ci'));
});

test('generates full badges', () => {
  const result = generateBadges(pkg, { set: 'full' });
  assert.ok(result.badges.some(b => b.key === 'downloads'));
  assert.ok(result.badges.some(b => b.key === 'stars'));
});

test('formats markdown json html', () => {
  const result = generateBadges(pkg);
  assert.match(formatBadges(result, 'markdown'), /img\.shields\.io/);
  assert.doesNotThrow(() => JSON.parse(formatBadges(result, 'json')));
  assert.match(formatBadges(result, 'html'), /<img/);
});

test('injects and updates badge block after title', () => {
  const once = injectBadges('# Demo\n\nText', 'BADGE1');
  const twice = injectBadges(once, 'BADGE2');
  assert.match(twice, /# Demo\n\n<!-- readme-badge-maker:start -->/);
  assert.match(twice, /BADGE2/);
  assert.doesNotMatch(twice, /BADGE1/);
});
