# Tasks

## 1. Paket und Graph

- [x] 1.1 `pkg/clotho_core` ohne Abhängigkeiten und Rechte sowie `examples/kern` als zweites Paket anlegen; fertig, wenn `blood check` durchläuft und das Beispiel einen `Editor` mit eigenen Daten erzeugt
- [x] 1.2 Knoten mit Anschlüssen hinzufügen, lesen, verschieben und in Größe und Daten ändern; fertig, wenn Tests zu „Knoten mit eigenen Daten“ und „Dauerhafte Kennungen“ bestehen
- [x] 1.3 Verbindungen prüfen und anlegen, mit Regel der Anwendung und Vorabprüfung; fertig, wenn es für jeden Ablehnungsgrund einen Test gibt und dieser besteht
- [x] 1.4 Knoten, Kanten und Anschlüsse in einem Durchlauf entfernen; fertig, wenn Tests zu „Keine hängenden Kanten“ und „Feste Reihenfolge“ bestehen
- [x] 1.5 Öffentliche Funktionen des Graphen im Quellcode beschreiben; fertig, wenn jede `pub`-Deklaration einen Kommentar hat

## 2. Verlauf

- [x] 2.1 Umkehrung für jede Änderung aus Block 1 aufzeichnen, dazu Rückgängig und Wiederholen; fertig, wenn Tests für jede Art von Änderung den Zustand davor und danach vergleichen
- [x] 2.2 Zusammenfassen, Abschließen und Abbrechen; fertig, wenn Tests zu „Zusammengehörige Änderungen“ und „Laufenden Schritt abbrechen“ bestehen und ein Ziehvorgang mit 200 Zwischenschritten je Knoten nur einen Eintrag hinterlässt
- [x] 2.3 Einstellbare Grenze des Verlaufs; fertig, wenn Tests mit 0, 1 und 200 Schritten bestehen
- [x] 2.4 Zufallstest mit festem Startwert, der 10.000 gemischte Änderungen samt Rückgängig und Wiederholen ausführt; fertig, wenn nach jedem Schritt keine Kante hängt, die Listen sortiert sind und vollständiges Rückgängig zum Anfang führt

## 3. Auswahl

- [x] 3.1 Ersetzen, Erweitern, Umschalten, Leeren und Auswahl per Rechteck; fertig, wenn Tests zu „Knoten und Kanten auswählen“ und „Auswahl per Rechteck“ bestehen
- [x] 3.2 Auswahl löschen und bei jedem Entfernen bereinigen, auch durch Rückgängig; fertig, wenn Tests zu „Auswahl löschen“ und „Auswahl bleibt gültig“ bestehen und der Zufallstest auch die Auswahl prüft

## 4. Ansicht

- [x] 4.1 Umrechnung, Verschieben und Zoom mit einstellbaren Grenzen aus dem Prototyp übernehmen; fertig, wenn für jedes Szenario der ersten drei Anforderungen aus `viewport` ein Test besteht
- [x] 4.2 Einpassen und Suche nach sichtbaren Knoten; fertig, wenn Tests mit negativen Koordinaten, leerem Graphen und zu kleiner Fläche bestehen

## 5. Zusammenspiel

- [x] 5.1 `examples/kern` zu einem lauffähigen Beispiel ausbauen und in der README zeigen; fertig, wenn der Befehl aus der README die dort gezeigte Ausgabe liefert
- [x] 5.2 Dieselbe Folge von Änderungen nativ und als WebAssembly ausführen; fertig, wenn beide denselben Endzustand melden
- [x] 5.3 Zeiten aus `graph-model` und `selection` mit 10.000 Knoten und 12.000 Kanten auf dem Referenzgerät messen; fertig, wenn die Werte in `docs/kern.md` stehen und mit den Grenzen verglichen sind

## Workflow follow-up

- Nach der Abnahme den Change archivieren.
- Danach den Change für den Canvas auf Desktop und Web planen.
