#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { loadPackage, generateBadges, formatBadges, injectBadges } from '../src/index.js';

function help() {
  return `readme-badge-maker\n\nGenerate clean Markdown badges for README files in seconds.\n\nUsage:\n  readme-badge-maker [package.json|project-dir] [options]\n  badge-maker [package.json|project-dir] [options]\n\nOptions:\n  --owner <owner>              GitHub owner override\n  --repo <repo>                GitHub repo override\n  --npm <name>                 npm package name override\n  --license <id>               license override\n  --set <minimal|full>         badge set (default: minimal)\n  --style <style>              shields style (default: flat-square)\n  --format <markdown|json|html> Output format (default: markdown)\n  --write-readme [file]        Insert/update badge block in README.md\n  -h, --help                   Show help\n\nExamples:\n  readme-badge-maker\n  readme-badge-maker . --set full --write-readme\n  badge-maker package.json --owner funnyhcat-dotcom --repo readme-badge-maker\n`;
}

const args = process.argv.slice(2);
if (args.includes('-h') || args.includes('--help')) { process.stdout.write(help()); process.exit(0); }
const options = { set: 'minimal', style: 'flat-square' };
let input = 'package.json';
let format = 'markdown';
let writeReadme = false;
let readmeFile = null;
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--owner') options.owner = args[++i];
  else if (a === '--repo') options.repo = args[++i];
  else if (a === '--npm') options.npm = args[++i];
  else if (a === '--license') options.license = args[++i];
  else if (a === '--set') options.set = args[++i] || options.set;
  else if (a === '--style') options.style = args[++i] || options.style;
  else if (a === '--format') format = args[++i] || format;
  else if (a === '--write-readme') {
    writeReadme = true;
    if (args[i + 1] && !args[i + 1].startsWith('-')) readmeFile = args[++i];
  } else if (!a.startsWith('-')) input = a;
  else { console.error(`Unknown option: ${a}`); process.exit(2); }
}
if (!['minimal', 'full'].includes(options.set)) { console.error('Invalid --set'); process.exit(2); }
if (!['markdown', 'json', 'html'].includes(format)) { console.error('Invalid --format'); process.exit(2); }
const { file, pkg } = loadPackage(input);
const result = generateBadges(pkg, options);
const output = formatBadges(result, format);
if (writeReadme) {
  const target = readmeFile ? path.resolve(readmeFile) : path.join(path.dirname(file), 'README.md');
  const before = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : `# ${pkg.name || result.repo.repo}\n`;
  fs.writeFileSync(target, injectBadges(before, formatBadges(result, 'markdown')));
  process.stdout.write(`Updated ${target}\n`);
} else {
  process.stdout.write(output);
}
