---
title: Where it works
description: What was tested on which system, and what was not.
section: Look things up
order: 210
---

Checked with Blood 0.0.28:

| | State | How it was checked |
| --- | --- | --- |
| Chrome | Works | [17 tests](../../tests/browser/browser.test.mjs) with mouse, keyboard and fingers, on Linux, macOS and Windows |
| Firefox | Works | The same tests on all three, without fingers |
| Safari | Works, picture not seen yet | The same tests in Safari 27 on macOS 26, without fingers and files. The machine cannot show pages, so nobody has seen the picture yet. WebKit, which Safari is made of, passes with pictures. |
| macOS | Works | All tests, and the example in a window |
| Linux | Works | All tests, and a [node dragged](../../tests/window.sh) in the example under X11. Wayland was not tried. |
| Windows | Works, experimental | The tests of the packages, and a [node dragged](../../tests/window.ps1) in the first example. The larger example does not build, because Blood refuses its own package for file dialogs. |

Not tested at all: a real touch screen, a screen reader, and a trackpad pinch by hand.

## The same result everywhere

A test plays one sequence of inputs into the native program and into the one for the browser. At the end, every node, every edge and the view have
to be [the same down to the last bit](../../examples/flow/web/replay.mjs).

## How large a graph can be

With 500 nodes and 600 edges, the canvas kept up with a display of 100 Hz on a Mac mini with M4, in a window and in Chrome. Edges with looks, groups and
the keyboard came later and have not been measured there yet. On slower computers, and without WebGPU, expect less.

[All measurements](../canvas.md) are in the repository, with what was found along the way.
