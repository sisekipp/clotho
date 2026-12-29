# Design

## Context

Motivation und Umfang stehen in [proposal.md](proposal.md). Vorhanden sind der [Kern](../../../pkg/clotho_core/editor.blood) und der [Prototyp](../../../spikes/canvas/view.blood) samt [Messbericht](../../../docs/machbarkeit.md). Vom Prototyp gelten weiter: Platzierung über die rechte untere Ecke, scharfe Schrift durch Anlegen in der Zoomstufe und höchstens 16 Kanten je Zeichenfläche ([Design dazu](../canvas-machbarkeit/design.md), Entscheidungen 1 bis 3).

## Goals / Non-Goals

**Goals:**

- Eine Anwendung braucht für einen ersten eigenen Editor höchstens etwa 60 Zeilen.
- Alle Eingaben lassen sich ohne Fenster testen.
- Der Canvas hält keine Kopie des Graphen.

**Non-Goals:**

- Eine Fassung ohne `ui`. Das Terminal bekommt später ein eigenes Paket auf demselben Kern.
- Austauschbare Gesten und Tastenkürzel. Erst einmal gibt es eine gute Voreinstellung.

## Decisions

### 1. Die Anwendung schreibt die Schleife über die Knoten

```blood
clotho.canvas(s.flow, mut v, area, { m => Msg.Flow(m) }) { mut v =>
    for n in s.flow.editor.nodes() {
        clotho.node(s.flow, mut v, n) { mut v, n, move look =>
            v.field("name", "Name", n.data.name, ui.FieldSpec {}) { move to => Msg.Rename { id: n.id, to: move to } }
        }
    }
}
```

`clotho.canvas` zeichnet Hintergrund, Kanten, Vorschau und Auswahlrechteck und nimmt Eingaben an. `clotho.node` platziert einen Knoten, zeichnet seine Anschlüsse und lässt Knoten außerhalb des sichtbaren Bereichs weg.

Alternative: eine einzige Funktion, die selbst über die Knoten läuft und je Knoten einen Rückruf aufruft, ähnlich den [`nodeTypes` von React Flow](https://reactflow.dev/api-reference/react-flow). Der Compiler lehnt das ab: Der Rückruf könnte den geliehenen Knoten in der `View` behalten. Die sichtbare Schleife kostet eine Zeile und erlaubt der Anwendung dafür, einzelne Knoten auszulassen.

### 2. Ein einziger Empfänger für alle Eingaben

Der Canvas hängt genau einen [`on_input`](https://github.com/anomalyco/blood/blob/5e39bf1df33b6f948a10ad29dc8060682bf0233d/pkg/ui/view.blood) an seine Fläche. Der liefert Koordinaten relativ zum Canvas, gedrückte Zusatztasten und Klickzahl und hält den Zeiger beim Ziehen fest. Welcher Knoten, Anschluss oder welche Kante getroffen ist, berechnet Clotho aus dem Graphen, in der Reihenfolge Anschluss, Knoten, Kante, freie Fläche.

Bedienelemente in Knoten bekommen ihre Eingaben von `ui` zuerst. Tasten erreichen den Canvas nur, wenn er selbst den Fokus hat, also nicht beim Tippen in einem Textfeld.

Alternative: `on_drag` je Knoten und Anschluss wie im Prototyp. Dort fehlen die Zusatztasten, und jeder Knoten bräuchte eigene Empfänger.

Mausbewegungen erzeugen nur während einer Geste eine Nachricht. Sonst würde jede Bewegung ein neues Bild auslösen.

### 3. `Flow<N, E>` hält Kern und Geste

`Flow` besteht aus dem öffentlichen `editor` und privatem Zustand: laufende Geste, Zoomstufe der Schrift, Farben, Ansichtsmodus. `flow.update(msg, cmds, link)` verarbeitet eine Nachricht und liefert, was sich geändert hat. Der Zeitgeber für scharfe Schrift läuft über `Cmds.scope`, damit die Anwendung ihn nicht kennen muss.

Ziehen nutzt die Zusammenfassung des Kerns: `begin` beim Überschreiten der Klickgrenze, `commit` beim Loslassen, `cancel` bei Escape. Neue Positionen werden immer aus den Startpositionen berechnet, damit sich keine Rundungsfehler aufsummieren.

Ändert die Anwendung den Graphen während einer Geste, etwa durch eine Nachricht aus dem Netz, prüft Clotho bei jeder Bewegung, ob die beteiligten Knoten noch da sind, und bricht sonst ab.

### 4. Eine Funktion für Regel und Daten einer Kante

`link` bekommt beide Knoten und Anschlüsse und liefert `Option<E>`: Daten heißt erlaubt, `None` heißt abgelehnt. Eine getrennte Regel könnte von der Erzeugung abweichen. Beim Ziehen fragt Clotho dieselbe Funktion, verwirft die Daten und merkt sich nur das Ergebnis für die Vorschau. `link` darf deshalb nichts verändern, was `Option<E>` als geliehener Aufruf ohnehin erzwingt.

### 5. Maße im Knoten rechnet die Anwendung mit `look.px` um

`look` enthält die Zoomstufe der Schrift, die echte Zoomstufe und ob der Knoten ausgewählt ist. `look.px(13.0)` ergibt die Größe in Bildpunkten. `Style.scale` allein wäre bequemer, [macht Schrift auf dem Mac aber unscharf](../canvas-machbarkeit/design.md).

Unterhalb der Zoomstufe 0,3 sagt `look`, dass Text nicht mehr lesbar ist. Ob die Anwendung ihn weglässt, entscheidet sie. Unser Beispiel tut es.

### 6. Kanten treffen

Für einen Klick prüft Clotho zuerst das Hüllrechteck und nähert die Kurve dann durch kurze Geradenstücke an. Das geschieht nur beim Drücken, nicht bei jeder Bewegung.

### 7. Tempo in Chrome

Reihenfolge: ungestört messen, GPU-Zeit aufzeichnen, dann ändern. Bekannter Ansatzpunkt ist, dass der [Browser-Adapter](https://github.com/anomalyco/blood/blob/5e39bf1df33b6f948a10ad29dc8060682bf0233d/pkg/ui/web/js/host.js) je Mausrad-Ereignis zweimal zeichnet. In unserer eigenen Startdatei lassen sich mehrere Ereignisse zu einem je Bild zusammenfassen, ohne `ui` zu ändern. Als zweites kommt infrage, unveränderte Knoten mit `begin_memo` zwischenzuspeichern.

Bleibt das Ziel trotzdem verfehlt, nennt der Messbericht die Ursache, und der Projektinhaber entscheidet, ob ein Issue bei Blood oder ein angepasstes Ziel der nächste Schritt ist.

### 8. Was geprüft ist und was nicht

Mit Blood 0.0.26 unter Linux ohne Fenster in einem Wegwerf-Paket ausgeführt, mit einem Knoten neben einer 200 Punkte breiten Seitenleiste:

| Annahme | Ergebnis |
|---|---|
| Ein generischer Canvas in einem eigenen Paket zeichnet von der Anwendung bestimmten Inhalt | funktioniert in der Form aus Entscheidung 1 |
| Eine Funktion mit eigener Schleife und Rückruf je Knoten | vier Varianten vom Compiler abgelehnt |
| Knopf im Knoten | sendet die Nachricht der Anwendung, der Canvas bekommt kein Drücken |
| Ziehen auf freier Stelle im Knoten | der Canvas bekommt Drücken, Bewegen und Loslassen, relativ zu seiner Fläche |
| Rücktaste nach Klick auf den Canvas | kommt beim Canvas an |
| Rücktaste im Textfeld eines Knotens | ändert nur den Text |

Nur im Quellcode gelesen: Zusatztasten in `on_input`, `Cmds.scope`, `begin_memo`.

Noch nicht geprüft: zwei Canvas in einem Fenster, Tastatur im echten Browser und die Bildzeit mit eigenem Knoteninhalt.

## Risks / Trade-offs

- [Eigener Inhalt kostet mehr Bildzeit als die Kästchen des Prototyps] → Das Beispiel wird mit 500 Knoten gemessen, bevor die Bedienung vollständig ist. Reicht es nicht, kommt das Zwischenspeichern aus Entscheidung 7 vor.
- [Die Anwendung vergisst `look.px`, und der Inhalt wächst nicht mit] → Beispiel und Kommentare zeigen es durchgehend.
- [Cmd+Z und Cmd+A sind im Browser vorbelegt] → Im Browser mit echter Tastatur prüfen und die Standardwirkung nur bei Fokus auf dem Canvas unterdrücken.
- [`ui` ändert sich mit jeder Blood-Version] → Alles, was `ui` anfasst, liegt in `pkg/clotho`. Der Kern bleibt unberührt.
