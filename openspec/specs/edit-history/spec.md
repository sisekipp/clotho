# edit-history Specification

## Purpose

Lässt Änderungen am Graphen rückgängig machen und wiederholen, in Schritten, die dem entsprechen, was ein Benutzer als eine Handlung versteht.

## Requirements

### Requirement: Änderungen rückgängig machen
Der Kern SHALL jede Änderung an Knoten, Anschlüssen, Kanten und den Daten der Anwendung rückgängig machen, sodass der Graph danach dem Zustand davor gleicht, einschließlich Kennungen und Reihenfolge.

#### Scenario: Gelöschter Knoten kommt zurück
- **WHEN** ein verbundener Knoten gelöscht und das Löschen rückgängig gemacht wird
- **THEN** sind Knoten, Daten und Kanten mit denselben Kennungen an derselben Stelle der Reihenfolge wieder da

#### Scenario: Nichts mehr rückgängig zu machen
- **WHEN** es keinen Schritt gibt und die Anwendung Rückgängig aufruft
- **THEN** bleibt der Graph unverändert und der Kern meldet, dass nichts geschehen ist

### Requirement: Änderungen wiederholen
Der Kern SHALL rückgängig gemachte Schritte wiederholen, bis eine neue Änderung erfolgt.

#### Scenario: Hin und zurück
- **WHEN** fünf Schritte rückgängig gemacht und fünfmal wiederholt werden
- **THEN** gleicht der Graph dem Zustand vor dem ersten Rückgängig

#### Scenario: Neue Änderung nach Rückgängig
- **WHEN** ein Schritt rückgängig gemacht wird und danach eine neue Änderung erfolgt
- **THEN** lässt sich der alte Schritt nicht mehr wiederholen

### Requirement: Zusammengehörige Änderungen
Der Kern SHALL der Anwendung erlauben, mehrere Änderungen zu einem Schritt zusammenzufassen.

#### Scenario: Knoten ziehen
- **WHEN** drei Knoten während eines Ziehvorgangs in 200 Zwischenschritten bewegt werden
- **THEN** bringt ein einziges Rückgängig alle drei an ihren Ausgangspunkt zurück

#### Scenario: Ergebnis gleicht dem Anfang
- **WHEN** ein Knoten gezogen und am Ausgangspunkt losgelassen wird
- **THEN** entsteht kein Schritt

### Requirement: Laufenden Schritt abbrechen
Der Kern SHALL eine begonnene Zusammenfassung auf Wunsch verwerfen und den Graphen auf den Stand vor ihrem Beginn zurücksetzen.

#### Scenario: Ziehen abbrechen
- **WHEN** der Benutzer einen Ziehvorgang abbricht
- **THEN** stehen alle Knoten wieder am Ausgangspunkt, und Rückgängig wie Wiederholen bieten dieselben Schritte wie vor dem Ziehen

#### Scenario: Rückgängig während des Ziehens
- **WHEN** die Anwendung während einer offenen Zusammenfassung Rückgängig aufruft
- **THEN** ändert sich nichts und der Kern meldet, dass nichts geschehen ist

### Requirement: Begrenzter Verlauf
Der Kern SHALL höchstens eine einstellbare Anzahl von Schritten aufbewahren, voreingestellt 200, und bei mehr Schritten die ältesten verwerfen.

#### Scenario: Grenze überschritten
- **WHEN** bei der Voreinstellung 201 Schritte erfolgt sind
- **THEN** lassen sich die letzten 200 rückgängig machen und der erste nicht mehr

### Requirement: Ansicht und Auswahl gehören nicht zum Verlauf
Der Kern SHALL Änderungen an Ansicht und Auswahl nicht als Schritte aufzeichnen.

#### Scenario: Zoomen nach einer Änderung
- **WHEN** ein Knoten verschoben, dann gezoomt und danach Rückgängig aufgerufen wird
- **THEN** steht der Knoten wieder am Ausgangspunkt und die Zoomstufe bleibt
