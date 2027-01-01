# The website

The start page with its live editor, and the documentation from [`docs/guide`](../docs/guide). Published at
[sisekipp.github.io/clotho](https://sisekipp.github.io/clotho/) with every change on `main`.

```sh
bash site/build.sh          # needs Blood 0.0.28 and LLVM's wasm-ld
npx serve site/dist
```

| | |
|---|---|
| [`live`](live) | The program on the start page, written with Clotho like any other. Five graphs in one editor |
| [`web`](web) | The start page and the look of the documentation: HTML, CSS and JavaScript without a build step |
| [`builder`](builder) | Makes the pages of the documentation, in Blood. A link that leads nowhere stops the build |

**The red thread** is part of the graph. The page asks the program after every frame what arrives at the node "This page"
([`page.blood`](live/page.blood)) and draws that many strands in that color ([`thread.js`](web/thread.js)). Cut the edge, and the page
loses its thread.

**The face** of 500 nodes is made from the logo by [`face.py`](live/face.py), like in the [film](../tools/film).

**Code on the start page** comes from [`examples/hello`](../examples/hello), and the code in the documentation is compared with the
examples by [`tests/snippets.mjs`](../tests/snippets.mjs).

To write a page for the documentation, add a Markdown file to `docs/guide`, with `title`, `description`, `section` and `order` on top.

The builder comes from [Kvasir](https://github.com/sisekipp/kvasir-blood), under the [Apache License 2.0](builder/LICENSE-kvasir.txt), and was changed. The fonts are under the
[Open Font License](web/fonts).
