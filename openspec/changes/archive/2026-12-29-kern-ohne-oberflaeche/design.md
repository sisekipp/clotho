# Design

## Context

Ausgangspunkt ist der Prototyp in [`spikes/canvas/model.blood`](../../../../spikes/canvas/model.blood) und der [Messbericht](../../../../docs/machbarkeit.md). Motivation und Umfang stehen in [proposal.md](proposal.md), das Verhalten in den Specs.

Blood ist auf 0.0.26 festgeschrieben. Links auf Blood zeigen auf den Commit dieser Version.

## Goals / Non-Goals

**Goals:**

- Der Compiler verhindert, dass Anwendungen den Graphen an den Regeln und am Verlauf vorbei ändern.
- Eigene Daten der Anwendung müssen weder kopierbar noch vergleichbar sein.
- Der Canvas-Change kommt ohne Änderungen am Datenmodell aus.

**Non-Goals:**

- Mehrere gleichzeitige Schreiber und das Zusammenführen getrennter Verläufe.
- Räumlicher Index. Bei der Zielgröße genügt ein Durchlauf über alle Knoten.

## Decisions

### 1. Eigenes Paket `clotho_core`, die Oberfläche kommt später als Paket `clotho`

`pkg/clotho_core` hängt nur von der Standardbibliothek ab und verlangt keine Rechte (`caps: []`). `ui` enthält nativen Code und verlangt von jedem Nutzer `allow_ffi`, wie [`spikes/canvas/package.blood`](../../../../spikes/canvas/package.blood) zeigt. Wer nur den Graphen braucht, soll das nicht erlauben müssen.

Die Namen folgen React Flow: Die meisten binden [`@xyflow/react`](https://github.com/xyflow/xyflow/blob/main/packages/react/package.json) ein, das den Kern [`@xyflow/system`](https://github.com/xyflow/xyflow/tree/main/packages/system) mitbringt. Deshalb bekommt das Paket mit der Oberfläche den kurzen Namen. Anders als dort enthält unser Kern nichts, was an einen Browser gebunden ist, und darf auch allein genutzt werden.

Alternative: ein Paket für alles. Das wäre einfacher einzubinden, schlösse aber Server und Terminal aus.

### 2. Ein `Editor<N, E>` besitzt alles, Lesen nur über Funktionen

`N` sind die Daten je Knoten, `E` die Daten je Kante. Graph, Verlauf und Auswahl liegen in privaten Feldern eines `Editor`. Die Ansicht ist ein eigener, immer gültiger Wert, den die Anwendung direkt austauscht. Änderungen gehen nur über seine Funktionen, das Lesen über geliehene Ausschnitte. Damit können Auswahl und Verlauf nie vom Graphen abweichen.

React Flow überlässt Knoten und Kanten dagegen dem Zustand der Anwendung und meldet Änderungen über Rückrufe ([API](https://reactflow.dev/api-reference/react-flow)). Das passt zu React, in Blood müsste jede Anwendung die Regeln selbst durchsetzen.

### 3. Kennungen zählen hoch, gesucht wird binär

`NodeId` und `EdgeId` sind eigene Typen um eine fortlaufende `u64`. Knoten und Kanten liegen lückenlos in je einem `Vec` in der Reihenfolge des Hinzufügens, die zugleich die Zeichenreihenfolge ist. Weil Kennungen nur wachsen und Rückgängig an die alte Stelle zurückschreibt, sind beide Listen immer nach Kennung sortiert. Eine binäre Suche findet jedes Element, ohne dass ein Index zu pflegen wäre.

Soll sich die Zeichenreihenfolge später ändern lassen, braucht sie ein eigenes Feld.

Alternative: eine `Map` von der Kennung zum Platz. So war es zuerst geplant, sie müsste aber nach jedem Löschen neu aufgebaut werden.

Alternative: [`SlotMap`](https://github.com/anomalyco/blood/blob/5e39bf1df33b6f948a10ad29dc8060682bf0233d/std/slot_map.blood) aus der Standardbibliothek. Sie vergibt Schlüssel selbst und macht sie beim Löschen ungültig, also bekäme ein Knoten nach Rückgängig eine neue Kennung. Außerdem ändert Löschen dort die Reihenfolge. Beides widerspricht den Specs.

### 4. Anschlüsse gehören zu den Daten des Knotens

Ein Anschluss hat eine von der Anwendung gewählte Nummer, eine Richtung (Ausgang oder Eingang), eine Seite des Knotens und eine relative Lage auf dieser Seite. Eine Kante verweist auf Knoten und Nummer. Doppelte Nummern an einem Knoten werden abgelehnt. So kennt der Kern die Endpunkte jeder Kante, ohne dass etwas gezeichnet wurde.

In React Flow entstehen Anschlüsse durch die gezeichnete [`Handle`-Komponente](https://reactflow.dev/docs/api/handle). Das würde den Kern an eine Oberfläche binden.

### 5. Der Verlauf speichert Umkehrungen, keine Kopien

Jede Änderung legt ab, was für ihren Rückweg nötig ist. Beim Löschen wandert der Knoten samt Daten in den Verlauf und bei Rückgängig wieder zurück. Beim Rückgängigmachen entsteht jeweils die Gegenrichtung, daraus wird Wiederholen. Eine Funktion erledigt damit beide Richtungen.

Alternative: Momentaufnahmen des ganzen Graphen, wie im [Beispiel von React Flow](https://reactflow.dev/examples/interaction/undo-redo). In Blood müssten dafür alle Daten der Anwendung kopierbar sein, und 200 Schritte hielten 200 Graphen im Speicher.

### 6. Zusammenfassen mit Beginnen, Abschließen und Abbrechen

- Ohne offene Zusammenfassung ist jede Änderung ein eigener Schritt.
- Innerhalb merkt sich der Verlauf je Knoten nur die erste Position. Ein langer Ziehvorgang wächst also nicht mit der Zahl der Zwischenschritte.
- Beim Abschließen fallen Positionen weg, die sich nicht geändert haben. Bleibt nichts übrig, entsteht kein Schritt.
- Schritte zum Wiederholen werden erst beim Abschließen verworfen. So stellt Abbrechen auch sie wieder her.
- Eine zweite Zusammenfassung innerhalb der ersten ist ein Fehler. Eine Oberfläche hat immer nur eine Geste, und Verschachtelung würde vergessenes Abschließen verdecken.

### 7. Löschen arbeitet in einem Durchlauf

Löschen nimmt eine Menge von Kennungen und verdichtet Knoten und Kanten in je einem Durchlauf. Der Verlauf speichert die entfernten Elemente, Rückgängig mischt sie anhand der Kennung in einem Durchlauf wieder ein. Einzelnes Einfügen würde bei 10.000 Knoten jedes Mal alle folgenden verschieben und wüchse quadratisch.

### 8. Regeln der Anwendung werden beim Aufruf übergeben

Eine Funktion, die ihre Umgebung einfängt, lässt sich in Blood nicht speichern, sondern nur direkt an einen Aufruf geben. Vorabprüfung und Anlegen nehmen die Regel deshalb als Argument. Beide nutzen dieselbe Prüfung, und es gibt je eine Kurzform ohne Regel.

### 9. Fehler sind Teil der Signatur

Unbekannte Kennungen, ungültige Maße und abgelehnte Verbindungen stehen als eigene Typen hinter `fails`. Der Grund einer Ablehnung ist eine Aufzählung, damit eine Oberfläche ihn anzeigen kann. Rückgängig und Wiederholen liefern nur wahr oder falsch, denn ein leerer Verlauf ist kein Fehler.

### 10. Was geprüft ist und was nicht

Mit Blood 0.0.26 unter Linux in Wegwerf-Paketen ausgeführt:

| Annahme | Ergebnis |
|---|---|
| Generischer Editor mit nicht kopierbaren Daten, Löschen und Rückgängig samt Kante | Test besteht |
| Löschen und Rückgängig eines Knotens mit neu aufgebautem Index bei 10.000 Knoten ohne Kanten | 1,6 ms, ein Lauf im Testmodus |
| Zugriff auf private Felder aus einem anderen Paket | Compiler lehnt ab |
| Regel mit eingefangener Variable als Argument aus einem anderen Paket | Test besteht |
| Daten eines Knotens austauschen und die alten behalten | `std.mem.replace` verlangt `std.Storable`. Der Kern zerlegt den Knoten stattdessen und nimmt dadurch jeden Typ |

Nur aus dem Quellcode gelesen: das Verhalten von `SlotMap`. Messwerte und der Vergleich mit WebAssembly stehen in [`docs/kern.md`](../../../../docs/kern.md).

## Risks / Trade-offs

- [Der Compiler ist jung, generischer Code über Paketgrenzen kann an Grenzen stoßen] → Der erste Aufgabenblock baut Editor und Beispiel in zwei Paketen, bevor der Rest folgt.
- [`f32` verliert bei weit entfernten Koordinaten Genauigkeit] → `ui` rechnet ebenfalls mit `f32`. Die Spec sichert ±100.000 Welteinheiten für sichtbare Punkte zu.
- [Der Verlauf hält gelöschte Daten fest] → Grenze von 200 Schritten, einstellbar bis null.
