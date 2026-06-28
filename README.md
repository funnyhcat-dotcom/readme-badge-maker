# readme-badge-maker

Generate clean Markdown badges for README files in seconds.

Badges make a project feel alive. This zero-dependency CLI creates useful npm, license, CI, Node, downloads, issues, and stars badges from `package.json` and GitHub metadata.

## Quick start

```bash
npx readme-badge-maker
```

```bash
# generate a full badge set
npx readme-badge-maker . --set full

# update README.md in place
npx readme-badge-maker . --set full --write-readme

# override GitHub repo detection
npx readme-badge-maker package.json --owner funnyhcat-dotcom --repo readme-badge-maker
```

## Example output

```md
[![npm version](https://img.shields.io/npm/v/readme-badge-maker?style=flat-square&color=cb3837)](https://www.npmjs.com/package/readme-badge-maker)
[![license](https://img.shields.io/badge/license-MIT-green?style=flat-square)](https://github.com/funnyhcat-dotcom/readme-badge-maker/blob/main/LICENSE)
[![CI](https://github.com/funnyhcat-dotcom/readme-badge-maker/actions/workflows/ci.yml/badge.svg)](https://github.com/funnyhcat-dotcom/readme-badge-maker/actions/workflows/ci.yml)
```

## README markers

`--write-readme` inserts or updates:

```md
<!-- readme-badge-maker:start -->
...
<!-- readme-badge-maker:end -->
```

## License

MIT
