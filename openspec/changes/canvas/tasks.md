# Tasks

## 1. Zeichnen

- [ ] 1.1 Paket `pkg/clotho` und Beispiel `examples/flow` mit Einstiegen für Desktop und Browser anlegen; fertig, wenn beide ein Fenster mit leerem Canvas neben einer Seitenleiste zeigen
- [ ] 1.2 `clotho.canvas` und `clotho.node` mit eigenem Inhalt, Zoom, scharfer Schrift und Weglassen unsichtbarer Knoten; fertig, wenn Tests die Szenarien aus „Eigener Knoteninhalt“ und die übernommenen Platzierungstests des Prototyps bestehen
- [ ] 1.3 Anschlüsse und Kanten für alle vier Seiten zeichnen; fertig, wenn Tests Lage und Richtung prüfen und bei 600 sichtbaren Kanten kein Strich verworfen wird
- [ ] 1.4 Farben aus dem Thema mit Möglichkeit zum Ersetzen; fertig, wenn Bildschirmfotos in Hell und Dunkel vorliegen
- [ ] 1.5 Bildzeit mit 500 Knoten eigenen Inhalts auf dem Referenzgerät messen; fertig, wenn die Werte neben denen des Prototyps in `docs/canvas.md` stehen

## 2. Ansicht und Auswahl

- [ ] 2.1 Treffer für Anschluss, Knoten, Kante und freie Fläche berechnen; fertig, wenn Tests bei den Zoomstufen 0,3, 1 und 2,5 und bei überlappenden Knoten bestehen
- [ ] 2.2 Ansicht verschieben und zoomen, auch neben einer Seitenleiste; fertig, wenn Tests zu „Einbettung in ein Fenster“ bestehen, auch mit zwei Canvas
- [ ] 2.3 Auswahl per Klick, Zusatztaste und Rechteck samt Darstellung; fertig, wenn für jedes Szenario ein Test besteht

## 3. Graph ändern

- [ ] 3.1 Ausgewählte Knoten gemeinsam ziehen, mit Klickgrenze und einem Schritt im Verlauf; fertig, wenn Tests zu „Auswahl gemeinsam ziehen“ bestehen
- [ ] 3.2 Verbinden in beide Richtungen mit `link` und Vorschau; fertig, wenn Tests zu „Verbinden in beide Richtungen“, „Verbindungen entscheiden“ und „Mögliche Verbindung anzeigen“ bestehen
- [ ] 3.3 Abbrechen mit Escape und durch das System, auch wenn die Anwendung einen beteiligten Knoten entfernt; fertig, wenn Tests für Ziehen, Verbinden und Rechteck bestehen
- [ ] 3.4 Tastenkürzel, Ansichtsmodus und Meldung der Änderungen; fertig, wenn Tests zu „Tastenkürzel“, „Nur ansehen“ und „Änderungen melden“ bestehen

## 4. Browser und Tempo

- [ ] 4.1 Startdatei für den Browser mit Pinch und Tastenkürzeln; fertig, wenn Löschen, Rückgängig und Alles auswählen in Chrome mit echten Tastaturereignissen wirken und die Seite nicht mitzoomt
- [ ] 4.2 Bildzeit in Chrome ungestört messen, Ursache der ausgelassenen Bilder bestimmen und beheben; fertig, wenn das 95. Perzentil höchstens 16,7 ms beträgt oder `docs/canvas.md` die Ursache belegt und die Entscheidung beim Projektinhaber liegt
- [ ] 4.3 Dieselbe Eingabefolge nativ und als WebAssembly abspielen; fertig, wenn beide denselben Endzustand melden

## 5. Abschluss

- [ ] 5.1 Beispiel mit Textfeld, Knopf und typisierten Anschlüssen fertigstellen; fertig, wenn es auf dem Mac und in Chrome von Hand bedient wurde
- [ ] 5.2 README um einen kurzen Einstieg ergänzen; fertig, wenn der gezeigte Code unverändert übersetzt
- [ ] 5.3 Prototyp unter `spikes/canvas` entfernen und Verweise anpassen; fertig, wenn `blood check` durchläuft und kein Link ins Leere zeigt

## Workflow follow-up

- `canvas-machbarkeit` vor diesem Change archivieren.
- Nach der Abnahme diesen Change archivieren und die Extras planen (Minimap, Bedienknöpfe, Auto-Layout).
