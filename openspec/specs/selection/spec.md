# selection Specification

## Purpose

Merkt sich, welche Knoten und Kanten ausgewählt sind, und lässt Anwendungen das Ausgewählte gemeinsam bearbeiten.

## Requirements

### Requirement: Knoten und Kanten auswählen
Der Kern SHALL eine Auswahl aus Knoten und Kanten ersetzen, erweitern, umkehren und leeren.

#### Scenario: Auswahl ersetzen
- **WHEN** A ausgewählt ist und die Anwendung die Auswahl durch B ersetzt
- **THEN** ist nur B ausgewählt

#### Scenario: Einzelnes Element umschalten
- **WHEN** A und B ausgewählt sind und die Anwendung A umschaltet
- **THEN** ist nur noch B ausgewählt

### Requirement: Auswahl per Rechteck
Der Kern SHALL alle Knoten auswählen, die ein Rechteck in Weltkoordinaten vollständig enthält, oder auf Wunsch alle, die es berührt.

#### Scenario: Teilweise überdeckt
- **WHEN** das Rechteck A ganz und B nur zur Hälfte überdeckt
- **THEN** ist in der Voreinstellung nur A ausgewählt und beim Berühren A und B

#### Scenario: Rechteck nach links oben aufgezogen
- **WHEN** das Rechteck von rechts unten nach links oben aufgezogen wird
- **THEN** ist die Auswahl dieselbe wie bei umgekehrter Richtung

#### Scenario: Kanten im Rechteck
- **WHEN** das Rechteck A und B auswählt und beide verbunden sind
- **THEN** ist auch die Kante zwischen A und B ausgewählt, eine Kante von A zu einem nicht ausgewählten Knoten dagegen nicht

### Requirement: Auswahl löschen
Der Kern SHALL alle ausgewählten Knoten und Kanten samt anhängenden Kanten in einem einzigen Schritt des Verlaufs löschen.

#### Scenario: Mehrere Knoten löschen
- **WHEN** drei ausgewählte Knoten gelöscht werden und danach einmal Rückgängig aufgerufen wird
- **THEN** sind alle drei Knoten und ihre Kanten wieder da

#### Scenario: Alles löschen
- **WHEN** in einem Graphen mit 10.000 Knoten und 12.000 Kanten alles ausgewählt und gelöscht wird
- **THEN** dauern Löschen und Rückgängig auf dem Referenzgerät jeweils höchstens 100 Millisekunden

### Requirement: Auswahl bleibt gültig
Der Kern SHALL Elemente aus der Auswahl nehmen, sobald sie nicht mehr im Graphen sind.

#### Scenario: Ausgewählter Knoten verschwindet
- **WHEN** ein ausgewählter Knoten gelöscht oder sein Hinzufügen rückgängig gemacht wird
- **THEN** enthält die Auswahl ihn nicht mehr

#### Scenario: Knoten kommt zurück
- **WHEN** das Löschen eines ausgewählten Knotens rückgängig gemacht wird
- **THEN** ist der Knoten wieder da und nicht ausgewählt
