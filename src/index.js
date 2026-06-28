import fs from 'node:fs';
import path from 'node:path';

function enc(s) { return encodeURIComponent(String(s)).replace(/-/g, '--'); }
function shield(label, message, color = 'blue', style = 'flat-square') {
  return `https://img.shields.io/badge/${enc(label)}-${enc(message)}-${enc(color)}?style=${encodeURIComponent(style)}`;
}
function md(image, url, alt) { return url ? `[![${alt}](${image})](${url})` : `![${alt}](${image})`; }

export function loadPackage(input = 'package.json') {
  const file = fs.existsSync(input) && fs.statSync(input).isDirectory() ? path.join(input, 'package.json') : input;
  try { return { file: path.resolve(file), pkg: JSON.parse(fs.readFileSync(file, 'utf8')) }; }
  catch { return { file: path.resolve(file), pkg: {} }; }
}

export function inferRepo(pkg, options = {}) {
  if (options.owner && options.repo) return { owner: options.owner, repo: options.repo };
  const raw = typeof pkg.repository === 'string' ? pkg.repository : pkg.repository?.url || '';
  const m = raw.match(/github\.com[:/]([^/]+)\/([^/.#]+)(?:\.git)?/i);
  if (m) return { owner: m[1], repo: m[2] };
  return { owner: options.owner || 'OWNER', repo: options.repo || pkg.name || 'REPO' };
}

export function generateBadges(pkg = {}, options = {}) {
  const style = options.style || 'flat-square';
  const repo = inferRepo(pkg, options);
  const npmName = options.npm || pkg.name;
  const license = options.license || pkg.license;
  const node = pkg.engines?.node;
  const badges = [];

  if (options.set === 'minimal' || options.set === 'full' || !options.set) {
    if (npmName) badges.push({ key: 'npm', markdown: md(`https://img.shields.io/npm/v/${encodeURIComponent(npmName)}?style=${style}&color=cb3837`, `https://www.npmjs.com/package/${npmName}`, 'npm version') });
    if (license) badges.push({ key: 'license', markdown: md(shield('license', license, 'green', style), `https://github.com/${repo.owner}/${repo.repo}/blob/main/LICENSE`, 'license') });
    badges.push({ key: 'ci', markdown: md(`https://github.com/${repo.owner}/${repo.repo}/actions/workflows/ci.yml/badge.svg`, `https://github.com/${repo.owner}/${repo.repo}/actions/workflows/ci.yml`, 'CI') });
  }

  if (options.set === 'full' || options.extra) {
    if (node) badges.push({ key: 'node', markdown: md(shield('node', node, '339933', style), 'https://nodejs.org/', 'node') });
    if (npmName) badges.push({ key: 'downloads', markdown: md(`https://img.shields.io/npm/dm/${encodeURIComponent(npmName)}?style=${style}&color=blue`, `https://www.npmjs.com/package/${npmName}`, 'downloads') });
    badges.push({ key: 'issues', markdown: md(`https://img.shields.io/github/issues/${repo.owner}/${repo.repo}?style=${style}`, `https://github.com/${repo.owner}/${repo.repo}/issues`, 'issues') });
    badges.push({ key: 'stars', markdown: md(`https://img.shields.io/github/stars/${repo.owner}/${repo.repo}?style=${style}`, `https://github.com/${repo.owner}/${repo.repo}/stargazers`, 'stars') });
  }

  return { repo, packageName: npmName || null, badges };
}

export function formatBadges(result, format = 'markdown') {
  if (format === 'json') return `${JSON.stringify(result, null, 2)}\n`;
  if (format === 'html') return `${result.badges.map(b => markdownToHtml(b.markdown)).join('\n')}\n`;
  return `${result.badges.map(b => b.markdown).join('\n')}\n`;
}

function markdownToHtml(markdown) {
  const linked = markdown.match(/^\[!\[(.*?)\]\((.*?)\)\]\((.*?)\)$/);
  if (linked) return `<a href="${linked[3]}"><img alt="${linked[1]}" src="${linked[2]}"></a>`;
  const img = markdown.match(/^!\[(.*?)\]\((.*?)\)$/);
  if (img) return `<img alt="${img[1]}" src="${img[2]}">`;
  return markdown;
}

export function injectBadges(readmeText, badgeMarkdown) {
  const start = '<!-- readme-badge-maker:start -->';
  const end = '<!-- readme-badge-maker:end -->';
  const block = `${start}\n${badgeMarkdown.trim()}\n${end}`;
  const re = new RegExp(`${escapeRe(start)}[\\s\\S]*?${escapeRe(end)}`);
  if (re.test(readmeText)) return readmeText.replace(re, block);
  const lines = readmeText.split(/\r?\n/);
  const titleIndex = lines.findIndex(line => /^#\s+/.test(line));
  if (titleIndex >= 0) {
    lines.splice(titleIndex + 1, 0, '', block);
    return lines.join('\n');
  }
  return `${block}\n\n${readmeText}`;
}
function escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
