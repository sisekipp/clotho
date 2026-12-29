# The logo

`build.py` draws every file in `docs/assets`. The shapes of the mark are in `mark.py`.

It needs `pip install shapely numpy fonttools`, and two fonts in `fonts/`, both under the SIL Open Font License:
[Anton](https://github.com/google/fonts/tree/main/ofl/anton) as `Anton-Regular.ttf` and
[JetBrains Mono](https://github.com/google/fonts/tree/main/ofl/jetbrainsmono) (the variable font) as `JetBrainsMono.ttf`.

```sh
python3 build.py ../../docs/assets
```

`social-preview.png` is a 1280 × 640 screenshot of the `social-preview.svg` it writes.
