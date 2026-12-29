# Proposal

## Why

Clotho soll auf Bloods `ui` aufsetzen, doch `ui` kennt keine frei platzierten Elemente, keinen Canvas-Viewport und begrenzt Zeichenflächen auf 256 Striche. Bevor wir eine öffentliche API festlegen, müssen wir mit einem lauffähigen Prototyp zeigen, dass ein Node-Editor mit 500 Knoten auf dem Desktop und im Browser flüssig bedienbar ist.

## What Changes

- Ein Blood-Workspace mit festgeschriebener Compiler-Version entsteht.
- Ein Prototyp zeigt 500 Knoten und 600 Kanten. Knoten lassen sich verschieben und verbinden, die Ansicht lässt sich verschieben und zoomen.
- Derselbe Canvas-Code läuft als Desktop-Fenster und als WebAssembly im Browser. Nur der Einstiegspunkt unterscheidet sich.
- Automatische Tests prüfen Platzierung, Trefferflächen und Koordinaten ohne Fenster.
- Ein Messbericht hält Bildzeiten und gefundene Lücken in `ui` fest und endet mit einer Entscheidung: weiter wie geplant, weiter mit Einschränkungen oder anderer Ansatz.

Nicht Teil dieses Changes:

- eine stabile öffentliche API, der Prototyp darf danach weggeworfen werden
- Auswahl mehrerer Knoten, Undo, Speichern und Laden
- eigene Knotentypen, Minimap, Controls und Auto-Layout
- Mobil, Terminal und Windows

## Capabilities

### New Capabilities

- `node-canvas`: Darstellung und direkte Bedienung eines Graphen auf einer frei verschiebbaren und zoombaren Fläche, mit gleichem Verhalten auf Desktop und im Browser.

### Modified Capabilities

Keine. Es gibt noch keine Specs.

## Impact

- **Code:** neuer Workspace mit dem Prototyp unter `spikes/canvas/`, dazu `docs/machbarkeit.md` als Messbericht.
- **Abhängigkeiten:** Blood 0.0.26 mit `ui` und `ui.web`. `ui` enthält nativen Code und braucht deshalb `allow_ffi`.
- **Werkzeuge:** Xcode Command Line Tools ab 16.3 für das Desktop-Fenster auf macOS, `wasm-ld` und ein Clang mit `wasm32` für den Browser-Build.
- **Folge-Changes:** Der Kern ohne UI, der eigentliche Canvas und die Extras bauen auf dem Ergebnis auf. Fällt die Entscheidung gegen `ui` aus, werden sie neu geplant.
