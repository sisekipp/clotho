# viewport Specification

## Purpose

Beschreibt den Ausschnitt und die Zoomstufe, mit denen ein Graph betrachtet wird, und rechnet zwischen Welt- und Bildkoordinaten um.

## Requirements

### Requirement: Umrechnung zwischen Welt und Bild
Der Kern SHALL Punkte und Rechtecke zwischen Welt- und Bildkoordinaten in beide Richtungen umrechnen.

#### Scenario: Hin und zurück
- **WHEN** ein sichtbarer Weltpunkt im Bereich von ±100.000 in Bildkoordinaten und zurück umgerechnet wird
- **THEN** weicht das Ergebnis um höchstens 0,1 Welteinheiten ab

### Requirement: Ansicht verschieben
Der Kern SHALL die Ansicht um eine Strecke in Bildpunkten verschieben, unabhängig von der Zoomstufe.

#### Scenario: Verschieben bei doppelter Größe
- **WHEN** die Zoomstufe 2 ist und die Ansicht um 50 Bildpunkte nach rechts verschoben wird
- **THEN** erscheint jeder Weltpunkt 50 Bildpunkte weiter rechts

### Requirement: Zoom um einen Punkt
Der Kern SHALL um einen Bildpunkt zoomen, sodass der Weltpunkt darunter stehen bleibt, und die Zoomstufe in einstellbaren Grenzen halten, voreingestellt 0,1 und 4.

#### Scenario: Punkt bleibt stehen
- **WHEN** um einen Bildpunkt gezoomt wird
- **THEN** liegt danach derselbe Weltpunkt auf höchstens 0,5 Bildpunkte genau darunter

#### Scenario: Grenze erreicht
- **WHEN** die obere Grenze erreicht ist und weiter hineingezoomt wird
- **THEN** ändert sich die Ansicht nicht

#### Scenario: Ungültiger Faktor
- **WHEN** der Zoomfaktor null, negativ oder keine endliche Zahl ist
- **THEN** ändert sich die Ansicht nicht

### Requirement: Graph einpassen
Der Kern SHALL die Ansicht so einstellen, dass alle oder ausgewählte Knoten mit einem gewünschten Rand mittig in eine Fläche passen, soweit die Zoomgrenzen es zulassen.

#### Scenario: Ganzer Graph
- **WHEN** ein Graph in eine Fläche von 1200 × 800 Bildpunkten mit 40 Bildpunkten Rand eingepasst wird und die nötige Zoomstufe in den Grenzen liegt
- **THEN** sind alle Knoten vollständig sichtbar und mindestens 40 Bildpunkte vom Rand entfernt

#### Scenario: Leerer Graph oder leere Fläche
- **WHEN** es keinen Knoten gibt oder die Fläche keinen Platz lässt
- **THEN** ändert sich die Ansicht nicht

### Requirement: Sichtbare Knoten finden
Der Kern SHALL angeben, welche Knoten im sichtbaren Ausschnitt liegen, damit eine Oberfläche nur diese zeichnen muss.

#### Scenario: Teilweise sichtbar
- **WHEN** ein Knoten nur mit einer Ecke in den Ausschnitt ragt
- **THEN** gehört er zu den sichtbaren Knoten
