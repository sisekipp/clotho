---
title: Installation
description: Get Blood, make a project, and add Clotho to it.
section: Start here
order: 2
---

You need Blood 0.0.30. Each version of Clotho belongs to one version of Blood, see the [changelog](../../CHANGELOG.md).

```sh
curl -fsSL https://raw.githubusercontent.com/anomalyco/blood/v0.0.30/tools/install/install.sh -o install.sh
sh install.sh --version 0.0.30
```

On macOS, a window needs nothing else but the Xcode Command Line Tools. What Linux needs is in
[`linux-packages.sh`](../../tests/linux-packages.sh), for Windows there is a [guide by Blood](https://github.com/anomalyco/blood/blob/v0.0.30/docs/windows-bootstrap.md#install-it).

Now make a project and add three packages: Blood's `ui`, the canvas, and the graph behind it.

```sh
blood new editor
cd editor
blood toolchain use 0.0.30
blood pkg add ui --allow-ffi --allow-callback blood_ui_live_relayout_cb
blood pkg add github:sisekipp/clotho@v0.1.1 --path pkg/clotho --allow-ffi
blood pkg add github:sisekipp/clotho@v0.1.1 --path pkg/clotho_core
```

`ui` has to be first, because it opens windows with native code, and you have to allow that. Clotho has no native code of its own, but it
uses `ui`, so Blood asks for the same permission again.

## Only the graph

`clotho_core` holds a graph with selection and undo and does not draw. It needs neither `ui` nor any permission:

```sh
blood pkg add github:sisekipp/clotho@v0.1.1 --path pkg/clotho_core
```

[The graph on its own](core.md) shows what it can do.

## Updating

Read the [changelog](../../CHANGELOG.md) first: until 1.0, a new version may change names and behavior. Then change the version in
`package.blood` and run:

```sh
blood pkg update
```

For the browser, also fetch the new `web.sh` and run `bash web.sh files web`. The JavaScript has to come from the same version.

Next: [your first editor](first-editor.md).
