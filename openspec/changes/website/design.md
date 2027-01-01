# Design

## Context

Motivation and scope are in [proposal.md](proposal.md). [Kvasir](https://github.com/sisekipp/kvasir-blood/tree/main/site) has a website of the same kind: a live program on the start page, and a builder written in Blood.

## Decisions

### 1. The page is the demo

One editor stays in the window while the chapters go by, and each chapter brings its own graph. It is an ordinary program with Clotho ([`site/live`](../../../site/live)) that uses only what the packages export. A video would be simpler, but it proves nothing.

One WebAssembly instance for all chapters, because Blood's browser host serves one surface per page ([`host.js`](https://github.com/anomalyco/blood/blob/v0.0.28/tools/ui-preview/host.js)).

### 2. The wheel belongs to the page

Clotho takes the wheel to zoom. On a page that scrolls this would be a trap, so the page keeps it, and Cmd or Ctrl with the wheel zooms. On a phone, the editor takes fingers only after a tap, and gives them back with "Done".

### 3. Builder in Blood

The builder is adapted from Kvasir's. It uses the packages `md`, `syntax` and `mermaid` that come [with Blood](https://github.com/anomalyco/blood/tree/v0.0.28/pkg), so the website needs no second toolchain. Alternative: a site generator for JavaScript, which would not know how to color Blood.

### 4. Nothing is written twice

Code and commands on the start page come from `examples/hello` and the installation page. Code in the documentation is compared with compiled examples by `tests/snippets.mjs`. A link that leads nowhere stops the build.

## What was tested

In Chromium 1440 and 390 points wide, without WebGPU: scrolling through all chapters, slider, color, cutting an edge and undoing it, arranging 500 nodes and undoing it, the tap on a phone, search, dark and light documentation, and reduced motion.

Not tested: WebGPU, Firefox, Safari and a real phone.

## Risks

- **Size:** the program has about 1.3 MB before compression. The text of the page does not wait for it, and without WebAssembly a picture takes its place.
- **Canvas 2D:** without WebGPU the 500 nodes move less smoothly.
