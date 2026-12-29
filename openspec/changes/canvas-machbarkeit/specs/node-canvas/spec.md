# Spec Delta

## Purpose

Stellt einen Graphen aus Knoten und Kanten auf einer frei verschiebbaren und zoombaren Fläche dar und lässt ihn direkt bedienen, auf dem Desktop und im Browser mit demselben Verhalten.

## ADDED Requirements

### Requirement: Freie Platzierung von Knoten
Der Canvas SHALL jeden Knoten an einer beliebigen x/y-Position in Weltkoordinaten darstellen, auch bei negativen Koordinaten und auch dann, wenn der Knoten nur teilweise im sichtbaren Bereich liegt.

#### Scenario: Knoten ragt links oben heraus
- **WHEN** ein Knoten so liegt, dass seine linke obere Ecke links und oberhalb des sichtbaren Bereichs ist
- **THEN** ist genau der Teil sichtbar, der in den sichtbaren Bereich fällt
- **AND** der sichtbare Teil reagiert auf den Zeiger

#### Scenario: Knoten liegt vollständig außerhalb
- **WHEN** ein Knoten vollständig außerhalb des sichtbaren Bereichs liegt
- **THEN** ist er nicht sichtbar und fängt keine Zeigereingaben ab

### Requirement: Knoten verschieben
Der Canvas SHALL einen Knoten mit dem Zeiger verschieben, sodass die gegriffene Stelle bei jeder Zoomstufe unter dem Zeiger bleibt.

#### Scenario: Verschieben bei halber Größe
- **WHEN** die Zoomstufe 0,5 ist und der Benutzer einen Knoten um 100 Bildpunkte nach rechts zieht
- **THEN** ändert sich die x-Position des Knotens um 200 Welteinheiten

#### Scenario: Zeiger verlässt den Knoten
- **WHEN** der Benutzer beim Ziehen den Zeiger schneller bewegt, als der Knoten folgt, oder die Fläche verlässt
- **THEN** folgt der Knoten weiter, bis der Benutzer loslässt

### Requirement: Ansicht verschieben
Der Canvas SHALL die Ansicht verschieben, wenn der Benutzer auf freier Fläche zieht, ohne die Weltkoordinaten der Knoten zu ändern.

#### Scenario: Ziehen auf freier Fläche
- **WHEN** der Benutzer auf freier Fläche um 50 Bildpunkte nach links zieht
- **THEN** wandern alle Knoten und Kanten um 50 Bildpunkte nach links
- **AND** die gespeicherten Positionen der Knoten bleiben gleich

### Requirement: Zoom um den Zeiger
Der Canvas SHALL mit dem Mausrad zwischen den Zoomstufen 0,1 und 4 zoomen und dabei den Weltpunkt unter dem Zeiger festhalten.

#### Scenario: Hineinzoomen über einem Knoten
- **WHEN** der Zeiger über einem Knoten steht und der Benutzer hineinzoomt
- **THEN** bleibt derselbe Punkt des Knotens unter dem Zeiger

#### Scenario: Grenze erreicht
- **WHEN** die Zoomstufe 4 ist und der Benutzer weiter hineinzoomt
- **THEN** ändert sich die Ansicht nicht

### Requirement: Scharfe Schrift
Der Canvas SHALL die Schrift in Knoten ab der Zoomstufe 0,3 scharf darstellen, sobald der Benutzer nicht mehr zoomt. Darunter SHALL er die Schrift weglassen, weil sie nicht mehr lesbar ist.

#### Scenario: Nach dem Zoomen
- **WHEN** der Benutzer auf eine Zoomstufe ab 0,3 zoomt und dann aufhört
- **THEN** ist die Schrift nach spätestens 200 Millisekunden in der Größe dieser Zoomstufe gerastert, nicht vergrößert oder verkleinert

### Requirement: Trefferflächen folgen dem Zoom
Der Canvas SHALL Knoten und Anschlüsse bei jeder Zoomstufe genau dort auf den Zeiger reagieren lassen, wo sie dargestellt sind.

#### Scenario: Vergrößerter Knoten
- **WHEN** ein Knoten auf das 2,5-Fache vergrößert ist und der Benutzer eine Stelle greift, die nur in der vergrößerten Darstellung zum Knoten gehört
- **THEN** wird dieser Knoten gegriffen

### Requirement: Knoten verbinden
Der Canvas SHALL eine Kante anlegen, wenn der Benutzer vom Ausgang eines Knotens zum Eingang eines anderen Knotens zieht, und währenddessen eine Vorschau der Kante zeigen.

#### Scenario: Gültige Verbindung
- **WHEN** der Benutzer am Ausgang von Knoten A beginnt und über dem Eingang von Knoten B loslässt
- **THEN** entsteht genau eine Kante von A nach B

#### Scenario: Loslassen auf freier Fläche
- **WHEN** der Benutzer die Verbindung auf freier Fläche loslässt
- **THEN** entsteht keine Kante und die Vorschau verschwindet

#### Scenario: Verbindung gibt es schon
- **WHEN** der Benutzer A und B erneut in derselben Richtung verbindet
- **THEN** entsteht keine zweite Kante

### Requirement: Kanten vollständig darstellen
Der Canvas SHALL jede Kante, die durch den sichtbaren Bereich läuft, als Kurve zwischen ihren Anschlüssen zeichnen, unabhängig von der Anzahl der Kanten.

#### Scenario: Viele Kanten gleichzeitig
- **WHEN** 600 Kanten gleichzeitig sichtbar sind
- **THEN** werden alle 600 gezeichnet und keine wird stillschweigend ausgelassen

#### Scenario: Knoten wird verschoben
- **WHEN** der Benutzer einen verbundenen Knoten verschiebt
- **THEN** folgen seine Kanten im selben Bild

### Requirement: Flüssige Bedienung
Der Canvas SHALL mit 500 Knoten und 600 Kanten beim Verschieben, Zoomen und Ziehen auf dem Referenzgerät 95 Prozent der Bilder in höchstens 16,7 Millisekunden fertigstellen, auf dem Desktop und im Browser.

#### Scenario: Ganzer Graph sichtbar
- **WHEN** der Graph so weit herausgezoomt ist, dass alle 500 Knoten sichtbar sind, und der Benutzer die Ansicht zehn Sekunden lang verschiebt
- **THEN** liegt das 95. Perzentil der Bildzeit bei höchstens 16,7 Millisekunden

### Requirement: Gleiches Verhalten auf Desktop und im Browser
Der Canvas SHALL dieselbe Folge von Eingaben auf dem Desktop und im Browser in denselben Graphen und dieselbe Ansicht überführen.

#### Scenario: Gleiche Eingabefolge
- **WHEN** auf beiden Plattformen dieselbe Folge aus Verschieben, Zoomen und Verbinden abläuft
- **THEN** stimmen Knotenpositionen, Kanten, Zoomstufe und Verschiebung überein
