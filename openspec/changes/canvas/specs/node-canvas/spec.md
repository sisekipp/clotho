# Spec Delta

## ADDED Requirements

### Requirement: Anschlüsse nach Vorgabe der Anwendung
Der Canvas SHALL jeden Anschluss an der Seite und Stelle des Knotens zeichnen, die im Graphen angegeben ist, und Kanten genau dort beginnen und enden lassen.

#### Scenario: Zwei Ausgänge rechts
- **WHEN** ein Knoten zwei Ausgänge auf der rechten Seite bei einem Viertel und drei Vierteln der Höhe hat
- **THEN** sind beide an diesen Stellen zu sehen und ihre Kanten beginnen dort

#### Scenario: Anschlüsse oben und unten
- **WHEN** eine Kante von einem Anschluss unten zu einem Anschluss oben führt
- **THEN** verlässt die Kurve den ersten Knoten nach unten und erreicht den zweiten von oben

### Requirement: Auswahl sichtbar machen
Der Canvas SHALL ausgewählte Knoten und Kanten deutlich anders darstellen als nicht ausgewählte.

#### Scenario: Knoten und Kante ausgewählt
- **WHEN** ein Knoten und eine Kante ausgewählt sind
- **THEN** unterscheiden sich beide sichtbar von den übrigen

### Requirement: Mögliche Verbindung anzeigen
Der Canvas SHALL beim Verbinden zeigen, ob das Loslassen an der aktuellen Stelle eine Kante ergibt.

#### Scenario: Erlaubtes und verbotenes Ziel
- **WHEN** der Benutzer eine Verbindung erst über einen erlaubten und dann über einen verbotenen Anschluss zieht
- **THEN** sieht die Vorschau in beiden Fällen unterschiedlich aus

### Requirement: Reihenfolge der Knoten
Der Canvas SHALL überlappende Knoten in der Reihenfolge des Graphen zeichnen und Eingaben dem obersten Knoten unter dem Zeiger geben.

#### Scenario: Zwei Knoten überlappen
- **WHEN** B nach A hinzugefügt wurde und der Benutzer in die Überlappung klickt
- **THEN** liegt B oben und wird ausgewählt
