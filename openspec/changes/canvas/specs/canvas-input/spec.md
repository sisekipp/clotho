# Spec Delta

## Purpose

Legt fest, wie Maus und Tastatur den Graphen, die Auswahl und die Ansicht verändern, damit sich jeder mit Clotho gebaute Editor auf Desktop und im Browser gleich bedient.

## ADDED Requirements

### Requirement: Auswahl per Klick
Der Canvas SHALL den angeklickten Knoten oder die angeklickte Kante als einziges Element auswählen und die Auswahl bei einem Klick auf freie Fläche leeren.

#### Scenario: Klick auf eine Kante
- **WHEN** der Benutzer höchstens 6 Bildpunkte neben einer Kante klickt und dort kein Knoten liegt
- **THEN** ist nur diese Kante ausgewählt

#### Scenario: Auswahl erweitern
- **WHEN** A ausgewählt ist und der Benutzer B mit gedrückter Cmd-Taste (macOS) oder Strg-Taste (sonst) anklickt
- **THEN** sind A und B ausgewählt, und ein zweiter solcher Klick auf B nimmt B wieder heraus

### Requirement: Auswahl per Rechteck
Der Canvas SHALL beim Ziehen auf freier Fläche mit gedrückter Umschalttaste ein Rechteck zeigen und alle vollständig enthaltenen Knoten auswählen.

#### Scenario: Rechteck über zwei Knoten
- **WHEN** der Benutzer ein Rechteck um zwei verbundene Knoten zieht
- **THEN** sind beide Knoten und die Kante zwischen ihnen ausgewählt und die Ansicht hat sich nicht bewegt

### Requirement: Auswahl gemeinsam ziehen
Der Canvas SHALL beim Ziehen eines ausgewählten Knotens alle ausgewählten Knoten bewegen und den Vorgang als einen Schritt des Verlaufs aufzeichnen.

#### Scenario: Drei Knoten ziehen
- **WHEN** drei Knoten ausgewählt sind, der Benutzer einen davon zieht und danach einmal Rückgängig auslöst
- **THEN** bewegen sich beim Ziehen alle drei gleich weit und stehen danach wieder am Ausgangspunkt

#### Scenario: Nicht ausgewählten Knoten ziehen
- **WHEN** A ausgewählt ist und der Benutzer B zieht
- **THEN** wird B zur einzigen Auswahl und nur B bewegt sich

#### Scenario: Zittern beim Klicken
- **WHEN** der Zeiger sich zwischen Drücken und Loslassen um höchstens 3 Bildpunkte bewegt
- **THEN** gilt das als Klick und kein Knoten bewegt sich

### Requirement: Verbinden in beide Richtungen
Der Canvas SHALL eine Verbindung vom Ausgang zum Eingang und ebenso vom Eingang zum Ausgang ziehen lassen und beim Loslassen den nächsten Anschluss im Umkreis von 20 Bildpunkten verwenden.

#### Scenario: Vom Eingang aus
- **WHEN** der Benutzer vom Eingang von B zum Ausgang von A zieht
- **THEN** entsteht eine Kante von A nach B

#### Scenario: Knapp daneben
- **WHEN** der Benutzer 15 Bildpunkte neben einem passenden Anschluss loslässt
- **THEN** entsteht die Kante zu diesem Anschluss

### Requirement: Vorgang abbrechen
Der Canvas SHALL ein laufendes Ziehen, Verbinden oder Auswahlrechteck mit der Escape-Taste abbrechen und den Zustand davor wiederherstellen.

#### Scenario: Escape beim Ziehen
- **WHEN** der Benutzer beim Ziehen eines Knotens Escape drückt und danach die Maus weiterbewegt
- **THEN** steht der Knoten am Ausgangspunkt und bleibt dort, und es gibt keinen neuen Schritt im Verlauf

#### Scenario: Fenster verliert den Zeiger
- **WHEN** das System den Ziehvorgang abbricht
- **THEN** ist die Wirkung dieselbe wie bei Escape

### Requirement: Tastenkürzel
Der Canvas SHALL mit Tastaturfokus auf Entf und Rücktaste die Auswahl löschen, auf Cmd/Strg+Z rückgängig machen, auf Cmd/Strg+Umschalt+Z wiederholen und auf Cmd/Strg+A alles auswählen.

#### Scenario: Löschen und zurückholen
- **WHEN** der Benutzer einen Knoten anklickt, die Rücktaste und dann Cmd/Strg+Z drückt
- **THEN** ist der Knoten mit seinen Kanten wieder da

#### Scenario: Textfeld in einem Knoten
- **WHEN** der Benutzer in einem Textfeld innerhalb eines Knotens die Rücktaste drückt
- **THEN** ändert sich nur der Text und kein Knoten wird gelöscht

### Requirement: Bedienelemente in Knoten
Der Canvas SHALL Knöpfe, Textfelder und andere Bedienelemente im Inhalt eines Knotens selbst reagieren lassen, ohne den Knoten zu ziehen.

#### Scenario: Knopf im Knoten
- **WHEN** der Benutzer einen Knopf im Knoten drückt und den Zeiger dabei leicht bewegt
- **THEN** löst der Knopf aus oder nicht, wie es für Knöpfe in `ui` üblich ist, und der Knoten bewegt sich nicht

#### Scenario: Freie Stelle im Knoten
- **WHEN** der Benutzer an einer Stelle des Inhalts ohne Bedienelement zieht
- **THEN** bewegt sich der Knoten

### Requirement: Nur ansehen
Der Canvas SHALL auf Wunsch der Anwendung Verschieben der Ansicht, Zoom und Auswahl erlauben, aber jede Änderung am Graphen verhindern.

#### Scenario: Ziehen im Ansichtsmodus
- **WHEN** der Ansichtsmodus aktiv ist und der Benutzer einen Knoten zieht oder die Rücktaste drückt
- **THEN** bleibt der Graph unverändert
