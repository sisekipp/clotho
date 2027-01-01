---
title: In the browser
description: Run the same program in a web page, and what the page decides.
section: Start here
order: 4
---

The same program runs in a web page. A script writes what the page needs:

```sh
curl -fsSLO https://raw.githubusercontent.com/sisekipp/clotho/v0.1.0/pkg/clotho/web/web.sh
bash web.sh new editor
```

It then tells you the remaining steps: add `ui.web`, put one line into `package.blood`, build, and serve the folder `web`. The build needs
`clang` and `wasm-ld`, on a Mac from `brew install llvm lld`.

`web/index.html` is yours to change. The editor fills the element with the id `surface`, which can have any size and place. Shortcuts of your
own with Cmd or Ctrl have to be named in the page, because the browser would keep them otherwise:

```js
await start({ shortcuts: ['Mod+d'] })
```

Text fields are real fields of the page, and Blood makes their text white. On a light background, change that in the page:

```css
#surface input { color: #18181b; caret-color: #18181b }
```

All other options are described in [`clotho.js`](../../pkg/clotho/web/clotho.js).

## The page and your program

`start` returns the running program. With it, the page can call functions that you export from Blood:

| | |
| --- | --- |
| `program.exports`, `program.handle` | The functions of the WebAssembly module, and the number that stands for your program in each call |
| `program.text(name)` | What an export writes as text |
| `program.send(name, bytes)` | Hands bytes to an export, such as a file |
| `program.refresh()` | Draws again after a change that did not come from an input |

The option `after` names a function that runs after a key, the end of a press and a change of the size. The
[larger example](../../examples/flow/web/app.js) uses all of this to save and open files. The
[start page of this website](../../site/web/home.js) shows an editor as a part of a longer page, where the wheel scrolls the page.

## Good to know

- There can be one editor per page, because Blood's host looks for the element `surface`.
- Blood draws with WebGPU, and where that is missing with Canvas 2D, which is slower. `start({ webgpu: false })` always takes Canvas 2D.
- `web.sh` fetches the files of Blood and Clotho for the versions that belong together. Do not mix them.
