# The film

`clotho.blood` is the film in the project's README, written in [Bloodshot](https://github.com/anomalyco/bloodshot). It lasts ten
seconds and loops. `assets.py` takes the logo from the banner, and `graph.py` packs the 500 nodes into its shape.

It needs a [Bloodshot checkout](https://github.com/anomalyco/bloodshot/blob/main/docs/setup.md), last built with commit `96c438342`,
`rsvg-convert`, `pip install numpy scipy pillow fonttools mapbox_earcut`, and the variable
[JetBrains Mono](https://github.com/google/fonts/tree/main/ofl/jetbrainsmono) as `fonts/JetBrainsMono.ttf` (SIL Open Font License).

```sh
./render.sh ~/bloodshot        # writes docs/media/clotho.mp4, clotho.webp and clotho-still.webp
./render.sh ~/bloodshot post   # writes clotho-post.mp4, a 1080 × 1350 cut for posting, which is not in the repository
```

After a change, run Bloodshot's picture check. The film plays by itself in the README, so it must not flash
([WCAG 2.3.1](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html)):

```sh
cd ~/bloodshot && ./scripts/bloodshot qa --video target/clotho.mp4
```
