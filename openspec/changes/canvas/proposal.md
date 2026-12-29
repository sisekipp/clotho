# Proposal

## Why

Der Prototyp zeigt feste Kästchen, und der Kern `clotho_core` zeichnet nichts. Erst ein Canvas, der beides verbindet, macht aus Clotho eine Bibliothek, mit der jemand einen eigenen Node-Editor für Desktop und Browser bauen kann.

## What Changes

- Ein neues Paket `clotho` zeichnet einen `clotho_core.Editor` mit Bloods `ui` und setzt Eingaben in Änderungen um. Wer es einbindet, bekommt den Kern mit.
- **Eigene Knoten:** Die Anwendung zeichnet den Inhalt jedes Knotens selbst, auch mit Knöpfen und Textfeldern. Clotho kümmert sich um Lage, Zoom, Anschlüsse und Kanten.
- **Bedienung:** Knoten einzeln oder gemeinsam ziehen, verbinden, auswählen per Klick und Rechteck, löschen, rückgängig machen und wiederholen, Ansicht verschieben und zoomen.
- **Verbindungsregeln:** Die Anwendung entscheidet, welche Verbindungen erlaubt sind. Schon beim Ziehen ist zu sehen, ob das Loslassen eine Kante ergibt.
- **Einbettung:** Der Canvas kann ein Teil des Fensters sein, etwa neben einer Seitenleiste.
- **Tempo in Chrome:** Die Ursache für ausgelassene Bilder beim Zoomen und Ziehen wird gesucht und, soweit ohne Eingriff in `ui` möglich, behoben.
- Ein Beispielprogramm läuft als Fenster und im Browser.

Nicht Teil dieses Changes:

- Minimap, Bedienknöpfe für Zoom, Hintergrundraster und Auto-Layout
- Knoten, die ihre Größe nach dem Inhalt richten. Die Anwendung gibt die Größe vor.
- Beschriftungen auf Kanten, eigene Kantenformen und das Umhängen bestehender Kanten
- Mitlaufen der Ansicht, wenn beim Ziehen der Rand erreicht ist
- Touch, Pinch auf dem Desktop, Mobil und Terminal
- Speichern und Laden, Kopieren und Einfügen
- Veröffentlichung als Paket und Zusagen zur Stabilität der API

## Capabilities

### New Capabilities

- `canvas-input`: Wie Maus und Tastatur den Graphen, die Auswahl und die Ansicht verändern.
- `app-integration`: Was eine Anwendung beisteuert und erfährt, wenn sie den Canvas einbindet: Knoteninhalt, Verbindungsregeln, Einbettung und Meldungen.

### Modified Capabilities

- `node-canvas`: Ergänzt um Auswahl, Anschlüsse nach Vorgabe der Anwendung und die Anzeige erlaubter Verbindungen. Die Anforderungen aus `canvas-machbarkeit` gelten unverändert weiter, auch die zur Bildzeit.

## Impact

- **Code:** neues Paket `pkg/clotho/` und ein Beispiel unter `examples/flow/` mit Einstiegen für Desktop und Browser. Der Prototyp unter `spikes/canvas/` entfällt am Ende, sein Messbericht bleibt.
- **Kern:** `clotho_core` bekommt höchstens kleine Ergänzungen, seine Specs ändern sich nicht.
- **Abhängigkeiten:** `ui` und `ui.web` aus Blood 0.0.26. Anwendungen müssen dafür wie bisher `allow_ffi` erlauben.
- **Reihenfolge:** setzt den Kern in `main` voraus. `canvas-machbarkeit` muss vor diesem Change archiviert werden, weil er `node-canvas` anlegt.
