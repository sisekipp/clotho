---
title: Troubleshooting
description: Messages and surprises, and what to do about them.
section: Look things up
order: 220
---

## Blood refuses to add Clotho

Add `ui` first, with both permissions. It opens windows with native code, and only you can allow that:

```sh
blood pkg add ui --allow-ffi --allow-callback blood_ui_live_relayout_cb
```

Then add Clotho with `--allow-ffi` too, as in the [installation](installation.md): it uses `ui`, and Blood asks for every package that does.

## The web page stays empty

- Open it through a server, such as `npx serve web`. From a file, browsers load no WebAssembly.
- The page needs the elements with the ids `surface`, `back`, `labels` and `access`, and `surface` needs a size.
- Is there a text in the element `error`? It names the reason.
- Fetch the files again with `bash web.sh files web`. They have to belong to your version of Blood.

## The linker for WebAssembly is missing

The build for the browser needs `clang` and `wasm-ld`: `brew install llvm lld` on a Mac, `apt-get install clang lld` on Debian and Ubuntu.

## Text in a field is white on white

Blood makes the text of fields white in the browser. Change that [in the page](browser.md).

## My shortcut does nothing in the browser

The page has to let it through: `start({ shortcuts: ['Mod+d'] })`. Some keys, such as Cmd+W, always belong to the browser.

## A new node cannot be connected

- An edge runs from a source to a target. Do the handles have different kinds?
- Does [your rule](connecting.md#your-rule) return `None`? It also decides about edges that are moved.
- Is the editor locked, by the button or with `view_only`?

## The content of my nodes does not grow with the zoom

Every size inside of a node has to go through [`look.px`](nodes.md#drawing), also those of fonts and margins.

## It is slow with many nodes

- Draw [less in small nodes](nodes.md#drawing).
- Leave `hovering` off.
- Use `edge_paint` for a few edges only.
- Build with `--release`.

## Something else

Look into the [open issues](https://github.com/sisekipp/clotho/issues), or open a new one with your version of Blood, your system and what you expected.
