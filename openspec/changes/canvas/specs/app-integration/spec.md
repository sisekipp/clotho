# Spec Delta

## Purpose

Beschreibt, was eine Anwendung beisteuert und erfährt, wenn sie den Canvas einbindet, damit sie eigene Knoten, Regeln und Oberflächen verwenden kann.

## ADDED Requirements

### Requirement: Eigener Knoteninhalt
Clotho SHALL den Inhalt jedes Knotens von der Anwendung zeichnen lassen und ihr dafür die Daten des Knotens, die Zoomstufe und den Auswahlzustand geben.

#### Scenario: Verschiedene Knotenarten
- **WHEN** eine Anwendung je nach Daten des Knotens ein Textfeld oder einen Knopf zeichnet
- **THEN** erscheinen beide Arten nebeneinander und funktionieren

#### Scenario: Inhalt bei anderer Zoomstufe
- **WHEN** die Anwendung ihre Maße mit der mitgegebenen Umrechnung angibt und die Zoomstufe 2 ist
- **THEN** ist der Inhalt doppelt so groß und die Schrift scharf

### Requirement: Eigene Nachrichten
Clotho SHALL der Anwendung erlauben, aus dem Inhalt eines Knotens ihre eigenen Nachrichten zu senden, unabhängig von den Nachrichten des Canvas.

#### Scenario: Knopf meldet den Knoten
- **WHEN** der Benutzer den Knopf in Knoten A drückt
- **THEN** erhält die Anwendung ihre eigene Nachricht mit der Kennung von A

### Requirement: Einbettung in ein Fenster
Clotho SHALL in einer beliebigen Fläche des Fensters arbeiten und nichts außerhalb davon zeichnen oder abfangen.

#### Scenario: Seitenleiste links
- **WHEN** links vom Canvas eine 200 Bildpunkte breite Seitenleiste liegt und der Benutzer über einem Knoten zoomt
- **THEN** bleibt der Punkt unter dem Zeiger stehen und die Seitenleiste bleibt frei und bedienbar

#### Scenario: Zwei Canvas nebeneinander
- **WHEN** eine Anwendung zwei Canvas zeigt und der Benutzer in einem davon einen Knoten zieht
- **THEN** ändert sich der andere nicht

### Requirement: Verbindungen entscheiden
Clotho SHALL die Anwendung vor dem Anlegen einer sonst gültigen Kante fragen, ob sie erlaubt ist, und von ihr die Daten der neuen Kante übernehmen.

#### Scenario: Typen passen nicht
- **WHEN** die Anwendung eine Verbindung von Zahl zu Text ablehnt
- **THEN** zeigt die Vorschau das beim Ziehen an und beim Loslassen entsteht keine Kante

#### Scenario: Daten der Kante
- **WHEN** die Anwendung eine Verbindung annimmt und ihr Daten mitgibt
- **THEN** trägt die neue Kante diese Daten

### Requirement: Änderungen melden
Clotho SHALL der Anwendung nach jeder Eingabe mitteilen, ob sich der Graph, nur die Auswahl, nur die Ansicht oder nichts geändert hat.

#### Scenario: Speichern nach einer Änderung
- **WHEN** der Benutzer einen Knoten zieht und loslässt
- **THEN** meldet Clotho genau einmal, beim Loslassen, eine abgeschlossene Änderung am Graphen

#### Scenario: Nur gezoomt
- **WHEN** der Benutzer zoomt
- **THEN** meldet Clotho eine Änderung der Ansicht und keine des Graphen

### Requirement: Farben anpassen
Clotho SHALL die Farben für Hintergrund, Kanten, Anschlüsse, Auswahl und Vorschau aus dem hellen oder dunklen Thema von `ui` ableiten und der Anwendung erlauben, sie zu ersetzen.

#### Scenario: Helles Thema
- **WHEN** die Anwendung das helle Thema verwendet
- **THEN** sind Kanten, Anschlüsse und Auswahl darauf erkennbar
