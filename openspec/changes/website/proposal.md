# Proposal

## Why

Clotho 0.1.0 is released, but there is no place that shows it. Who finds the repository sees a film and a long README, and has to install a compiler before the first node moves. The guide covers the first editor, and everything else is a list in the README.

## What Changes

- **Start page:** a live editor written with Clotho, which changes its graph while the page scrolls. What it computes changes the page itself.
- **Documentation:** a page for every topic, with navigation and search, made from Markdown files in `docs/guide`. They replace the single file `docs/guide.md`.
- **README:** shorter. What has a page in the documentation becomes a link.
- **Publishing:** every pull request builds the website, and `main` publishes it with GitHub Pages.

Not part of this change:

- a domain of its own
- a reference of every function, made from the source code
- documentation for more than one version
- a place to write and run Blood code in the browser
- anything that counts or follows visitors

## Capabilities

### New Capabilities

- `website`: What the website shows, and how it stays correct.

### Modified Capabilities

None.

## Impact

- **API:** unchanged.
- **Repository:** new are `site`, `docs/guide/` and `.github/workflows/site.yml`. `docs/guide.md` is split up, and the release 0.1.0 keeps its copy.
- **Dependencies:** none for the packages. The builder uses Blood's own `md`, `syntax` and `mermaid`.
- **By hand:** GitHub Pages has to be switched on once, in the settings of the repository.
