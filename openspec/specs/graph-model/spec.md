# graph-model Specification

## Purpose

Hält einen Graphen aus Knoten, Anschlüssen und Kanten samt den Daten der Anwendung und sorgt dafür, dass er nach jeder Änderung gültig bleibt.

## Requirements

### Requirement: Knoten mit eigenen Daten
Der Kern SHALL Knoten mit Position, Größe, Anschlüssen und Daten eines von der Anwendung gewählten Typs aufnehmen und unverändert wieder ausgeben.

#### Scenario: Knoten hinzufügen und lesen
- **WHEN** eine Anwendung einen Knoten mit eigenen Daten hinzufügt und ihn über seine Kennung liest
- **THEN** erhält sie dieselbe Position, Größe, Anschlüsse und Daten zurück

#### Scenario: Ungültige Maße
- **WHEN** eine Position oder Größe keine endliche Zahl ist oder eine Größe negativ ist
- **THEN** meldet der Kern einen Fehler und der Graph bleibt unverändert

### Requirement: Dauerhafte Kennungen
Der Kern SHALL jedem Knoten und jeder Kante eine Kennung geben, die sich nie ändert und in demselben Graphen nie für ein anderes Element wiederverwendet wird.

#### Scenario: Anderer Knoten wird gelöscht
- **WHEN** ein Knoten gelöscht wird
- **THEN** führen die Kennungen aller übrigen Knoten weiter zu denselben Knoten

#### Scenario: Veraltete Kennung
- **WHEN** eine Anwendung die Kennung eines gelöschten Knotens verwendet, nachdem neue Knoten hinzugekommen sind
- **THEN** meldet der Kern, dass es den Knoten nicht gibt, und ändert keinen anderen Knoten

### Requirement: Feste Reihenfolge
Der Kern SHALL Knoten und Kanten in der Reihenfolge ausgeben, in der sie hinzugefügt wurden.

#### Scenario: Löschen aus der Mitte
- **WHEN** von den Knoten A, B und C der Knoten B gelöscht wird
- **THEN** gibt der Kern A vor C aus

### Requirement: Verbindung zwischen Anschlüssen
Der Kern SHALL eine Kante nur von einem vorhandenen Ausgang zu einem vorhandenen Eingang anlegen und eine abgelehnte Verbindung mit dem Grund melden, ohne den Graphen zu ändern.

#### Scenario: Gültige Verbindung
- **WHEN** eine Anwendung einen Ausgang von A mit einem Eingang von B verbindet
- **THEN** entsteht genau eine Kante zwischen diesen beiden Anschlüssen

#### Scenario: Falsche Richtung
- **WHEN** eine Anwendung zwei Ausgänge verbindet
- **THEN** wird die Verbindung mit dem Grund „falsche Richtung“ abgelehnt

#### Scenario: Verbindung gibt es schon
- **WHEN** eine Kante zwischen denselben beiden Anschlüssen besteht
- **THEN** wird die Verbindung mit dem Grund „schon vorhanden“ abgelehnt

#### Scenario: Zweiter Anschluss desselben Knotens
- **WHEN** A und B verbunden sind und die Anwendung einen anderen Ausgang von A mit demselben Eingang von B verbindet
- **THEN** entsteht eine zweite Kante

### Requirement: Knoten nicht mit sich selbst verbinden
Der Kern SHALL eine Verbindung eines Knotens mit sich selbst ablehnen, solange die Anwendung sie nicht ausdrücklich erlaubt.

#### Scenario: Voreinstellung
- **WHEN** eine Anwendung ohne weitere Einstellung den Ausgang eines Knotens mit seinem eigenen Eingang verbindet
- **THEN** wird die Verbindung mit dem Grund „gleicher Knoten“ abgelehnt

### Requirement: Eigene Verbindungsregeln
Der Kern SHALL der Anwendung erlauben, eine sonst gültige Verbindung anhand der beiden Knoten und Anschlüsse abzulehnen.

#### Scenario: Datentypen passen nicht
- **WHEN** die Regel der Anwendung eine Verbindung zwischen Zahl und Text ablehnt
- **THEN** entsteht keine Kante und der Grund lautet „von der Anwendung abgelehnt“

#### Scenario: Vorabprüfung
- **WHEN** eine Oberfläche während des Ziehens fragt, ob eine Verbindung erlaubt wäre
- **THEN** erhält sie dieselbe Antwort wie beim Anlegen und der Graph bleibt unverändert

### Requirement: Keine hängenden Kanten
Der Kern SHALL mit einem Knoten oder Anschluss auch alle Kanten entfernen, die daran hängen.

#### Scenario: Verbundener Knoten wird gelöscht
- **WHEN** ein Knoten mit drei Kanten gelöscht wird
- **THEN** sind der Knoten und genau diese drei Kanten entfernt

#### Scenario: Anschluss fällt weg
- **WHEN** die Anwendung die Anschlüsse eines Knotens ändert und ein verbundener Anschluss nicht mehr dabei ist
- **THEN** sind die Kanten dieses Anschlusses entfernt und die übrigen Kanten des Knotens bleiben

### Requirement: Große Graphen
Der Kern SHALL in einem Graphen mit 10.000 Knoten und 12.000 Kanten auf dem Referenzgerät das Verschieben, Löschen oder Verbinden eines einzelnen Knotens in höchstens 4 Millisekunden abschließen.

#### Scenario: Einzelner Knoten
- **WHEN** ein Knoten in der Mitte dieses Graphen gelöscht wird
- **THEN** ist die Änderung nach höchstens 4 Millisekunden abgeschlossen
