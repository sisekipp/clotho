# Tasks

## 1. Grundgerüst

- [x] 1.1 `workspace.blood` und das Paket unter `spikes/canvas/` mit Compiler 0.0.26, `ui` und `ui.web` anlegen; fertig, wenn `blood check` ohne Fehler durchläuft
- [x] 1.2 Leeres Desktop-Fenster öffnen; fertig, wenn `blood run` auf dem Mac ein Fenster zeigt
- [ ] 1.3 Dasselbe als WebAssembly bauen und lokal ausliefern; fertig, wenn Chrome dieselbe leere Fläche ohne Fehler in der Konsole zeigt

## 2. Rechenlogik

- [x] 2.1 Umrechnung zwischen Welt- und Bildkoordinaten sowie Zoom um den Zeiger mit den Grenzen 0,1 und 4 schreiben; fertig, wenn Tests zeigen, dass der Punkt unter dem Zeiger stehen bleibt
- [x] 2.2 Knoten verschieben, Kante anlegen, doppelte Kante ablehnen und Zielanschluss finden; fertig, wenn für jedes Szenario aus „Knoten verschieben“ und „Knoten verbinden“ ein Test besteht
- [x] 2.3 Erzeuger für einen immer gleichen Testgraphen mit 500 Knoten und 600 Kanten schreiben; fertig, wenn ein Test Anzahl und Gleichheit zweier Läufe bestätigt

## 3. Knoten darstellen und bedienen

- [x] 3.1 Knoten über die rechte untere Ecke platzieren, skalieren und außerhalb des sichtbaren Bereichs weglassen; fertig, wenn Tests ohne Fenster die Rechtecke bei negativen Koordinaten und den Zoomstufen 0,5, 1 und 2,5 bestätigen
- [x] 3.2 Ziehen von Knoten, Verschieben der Ansicht und Zoom mit dem Mausrad anschließen; fertig, wenn Tests mit simulierten Eingaben die Szenarien aus der Spec bestehen
- [ ] 3.3 Zoom per Trackpad-Pinch im Browser ergänzen; fertig, wenn die Fläche in Chrome zoomt und die Seite dabei ihre Größe behält
- [ ] 3.4 Schrift nach dem Zoomen in echter Größe rastern; fertig, wenn ein Test unskalierte Schrift bei 0,3, 1 und 2,7 bestätigt und die Schrift auf dem Mac scharf aussieht

## 4. Kanten

- [x] 4.1 Kanten in Gruppen zu höchstens 16 auf Zeichenflächen verteilen und unsichtbare weglassen; fertig, wenn ein Test mit 600 sichtbaren Kanten keine verworfenen Striche meldet
- [ ] 4.2 Anschlüsse und Vorschau beim Verbinden zeichnen; fertig, wenn Verbinden in Tests und von Hand auf beiden Plattformen klappt

## 5. Messen und entscheiden

- [ ] 5.1 Bildzeiten für Verschieben, Zoomen und Ziehen jeweils zehn Sekunden lang auf dem Referenzgerät aufzeichnen, auf dem Desktop und in Chrome; fertig, wenn Rohdaten und 95. Perzentile vorliegen
- [x] 5.2 Dieselbe Eingabefolge im nativen Build und im WebAssembly-Build abspielen; fertig, wenn der Endzustand übereinstimmt
- [ ] 5.3 `docs/machbarkeit.md` mit Messwerten, Bildschirmfotos der Zoomstufen, Lücken in `ui` und der Entscheidung nach Abschnitt 7 des Designs schreiben; fertig, wenn jedes Szenario der Spec als erfüllt oder nicht erfüllt aufgeführt ist

## Workflow follow-up

- Der Projektinhaber entscheidet anhand des Berichts, ob die Folge-Changes wie geplant kommen.
- Danach den Change archivieren.
