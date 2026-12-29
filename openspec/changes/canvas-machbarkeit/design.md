# Design

## Context

Motivation und Umfang stehen in `proposal.md`, das geforderte Verhalten in `specs/node-canvas/spec.md`. Grundlage ist Blood 0.0.26 (Commit `5e39bf1`).

**Geprüft** mit einem kleinen Test ohne Fenster gegen `ui` 0.0.26 unter Linux:

| Frage | Ergebnis |
|---|---|
| Kann ein Knoten bei negativen Koordinaten liegen? | Ja. Ein Knoten von 100×40 lag bei x=-60, y=-20. |
| Trifft der Zeiger einen vergrößerten Knoten? | Ja. Bei Zoom 2,5 ließ sich der Knoten an einer Stelle greifen, die nur vergrößert zu ihm gehört. |
| In welchen Koordinaten kommen Ziehbewegungen an? | In Bildpunkten der Ansicht, nicht skaliert. 10 Punkte Bewegung ergaben bei Zoom 2,5 den Wert 10. |
| Kommt das Mausrad über einem Knoten beim Canvas an? | Ja, solange der Knoten selbst das Mausrad nicht abfängt. |
| Wie lange dauert der Bildaufbau mit 500 Knoten? | Rund 3,7 ms je Bild im Entwicklungsmodus in einer Linux-VM, ohne Kanten und ohne GPU. |

**Nur im Quellcode gelesen:**

- Eine Zeichenfläche fasst [256 Striche](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/ui/canvas.blood). Eine kubische Bézierkurve belegt davon bis zu 16.
- Der Browser-Adapter [ignoriert das Mausrad mit Strg oder Cmd](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/ui/web/js/host.js). So melden Browser meist auch den Trackpad-Pinch.
- In den nativen Fenster-Schichten von `ui` für macOS, Linux und Windows fand die Suche keine Pinch-Geste.
- `Style.scale` skaliert [erst nach dem Layout](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/ui/style.blood). Der Platzbedarf im Layout bleibt also unverändert.

Fenster, GPU-Ausgabe und der Browser-Build sind noch **nicht** geprüft.

## Goals / Non-Goals

**Goals:**

- Die drei Risiken Platzierung, Kantenmenge und Bildzeit mit Messwerten klären.
- Rechenlogik und Darstellung so trennen, dass der Kern im nächsten Change neu und sauber entstehen kann.

**Non-Goals:**

- Eine fertige Paketstruktur oder stabile Namen.
- Änderungen an `ui` oder ein Fork davon.

## Decisions

### 1. Knoten über ihre rechte untere Ecke platzieren

Jeder Knoten liegt in einem eigenen Platzhalter in einem `v.stack`. Der Platzhalter reicht von der linken oberen Ecke des Canvas bis zur rechten unteren Ecke des Knotens und richtet seinen Inhalt am Ende aus. Ist der Knoten größer als der Platzhalter, ragt er links oder oben heraus. [Bloods Layout erhält diesen negativen Versatz ausdrücklich](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/ui/slab/layout.blood).

```blood
v.row_at("slot", i, ui.Box { w: .Fixed(right), h: .Fixed(bottom), justify: .End, align: .End }) { mut v =>
    v.col("node", ui.Box { style: scaled, w: .Fixed(node_w), h: .Fixed(node_h) }) { mut v => ... }
}
```

`right` und `bottom` sind bei jedem sichtbaren Knoten positiv. Knoten außerhalb des sichtbaren Bereichs werden gar nicht erst deklariert.

Alternativen:

- *Abstände über `pad`:* scheidet aus, weil negative Werte auf 0 gesetzt werden.
- *Versatz über Animationsspuren (`Prop.X`, `Prop.Y`):* möglich, aber als Animation gedacht und schwerer nachvollziehbar.
- *Alles selbst auf eine Zeichenfläche malen:* verliert Bedienelemente, Texteingabe und Barrierefreiheit in den Knoten.

### 2. Zoom je Knoten statt für die ganze Fläche

Jeder Knoten bekommt `scale` mit dem Ankerpunkt rechts unten, passend zu Entscheidung 1. Positionen rechnet Clotho selbst von Welt- in Bildkoordinaten um. So bleiben Ausblenden und Treffer einfach.

Alternative: eine skalierte Gesamtfläche. Dann müssten die Platzhalter in Weltkoordinaten liegen, und negative Weltkoordinaten bräuchten eine Sonderbehandlung.

**Nachtrag nach dem ersten Test auf dem Mac:** `scale` vergrößert auf dem Desktop [fertig gerasterte Buchstaben](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/ui/mac/metal_mac.m), die Schrift wird dadurch unscharf. Knoten werden deshalb gleich in der Zoomstufe angelegt, mit passender Schriftgröße. Nur während des Zoomens gleicht `scale` den Rest aus, höchstens um den Faktor 1,25. 120 ms nach dem letzten Zoomschritt wird die Schrift in der genauen Größe neu gerastert. Bei jedem Bild neu zu rastern wäre einfacher, würde aber Bloods begrenzten Zwischenspeicher für Buchstaben ständig neu füllen.

### 3. Kanten auf mehrere Zeichenflächen verteilen

Kanten liegen in Zeichenflächen unter den Knoten, in Bildkoordinaten. Jede Fläche bekommt höchstens 16 Kanten, denn 16 × 16 Striche ergeben genau die Grenze von 256. Kanten, deren Hüllrechteck den sichtbaren Bereich nicht berührt, entfallen vorher. Bei 600 sichtbaren Kanten sind das 38 Flächen. `Ctx.dropped` muss in jedem Test 0 sein.

Alternative: Flächen nach tatsächlichem Strichverbrauch füllen. Das spart Flächen, lohnt sich aber erst, wenn die Messung hier einen Engpass zeigt.

### 4. Mausrad zoomt, Ziehen auf freier Fläche verschiebt

Das entspricht der [Voreinstellung von React Flow](https://reactflow.dev/learn/concepts/the-viewport) und kommt ohne Strg-Taste aus, die der Browser-Adapter verschluckt. Den Trackpad-Pinch im Browser fängt eine kleine Ergänzung auf unserer Seite ab: Sie nimmt Mausrad-Ereignisse mit Strg entgegen, verhindert den Seitenzoom und reicht sie ohne Strg weiter. Pinch auf dem Desktop kommt in den Messbericht als Lücke.

### 5. Rechenlogik ohne `ui`

Umrechnung, Zoom um den Zeiger, Treffer auf Anschlüsse und das Anlegen von Kanten sind reine Funktionen auf einem Zustand. Desktop und Browser benutzen dieselben Funktionen `draw` und `on`. Beim Loslassen einer Verbindung bestimmt Clotho den Zielanschluss selbst aus den Positionen, weil das Ziehen am Startknoten gebunden bleibt.

### 6. Aufbau

```
workspace.blood          Compiler 0.0.26 festgeschrieben
spikes/canvas/
  model.blood            Zustand und Rechenlogik
  view.blood             draw und on
  desktop/               Einstieg Desktop und Messprogramm
  web/                   Einstieg Browser mit HTML, JavaScript und Messung
docs/machbarkeit.md      Messbericht
```

Desktop und Browser sind eigene Pakete im Workspace, weil der Browser-Build Exporte braucht und das Desktop-Paket nicht im WebAssembly landen soll. Der Browser-Einstieg folgt Bloods eigenem Beispiel [`tools/ui-preview`](https://github.com/anomalyco/blood/blob/v0.0.26/tools/ui-preview/README.md). Übernehmen wir daraus Code, übernehmen wir auch den MIT-Lizenzhinweis.

### 7. Entscheidungsregel

- **Weiter wie geplant:** alle Szenarien der Spec sind auf beiden Plattformen erfüllt.
- **Weiter mit Einschränkungen:** alle Bedienszenarien sind erfüllt, aber die Bildzeit liegt auf einer Plattform zwischen 16,7 und 33 ms.
- **Anderer Ansatz:** ein Bedienszenario ist mit `ui` nicht erfüllbar, oder die Bildzeit liegt über 33 ms.

Referenzgerät ist ein Mac mini mit der aktuellen Chrome-Version. Der Messbericht nennt Modell und Versionen.

## Risks / Trade-offs

- [500 Knoten plus 38 Zeichenflächen sind im Browser zu langsam] → Zuerst messen. Danach den Knoteninhalt bei kleinem Zoom vereinfachen: Unter 0,3 entfallen die Namen, sie wären keine 4 Punkte hoch und Unverändertes zwischenspeichern.
- [Skalierter Text wirkt unscharf] → Eingetreten und mit dem Nachtrag zu Entscheidung 2 behoben. Zusätzlich bei 0,1, 0,5, 1, 2 und 4 mit Bildschirmfotos prüfen und im Bericht festhalten.
- [Knoten mit eigenem Mausrad-Verhalten blockieren den Zoom] → Nach 0.0.26 ist im Entwicklungszweig beschrieben, dass [unbenutzte Mausrad-Ereignisse nach außen weitergereicht werden](https://github.com/anomalyco/blood/blob/84fd4b063bcdd97e1305e833da76d99f8473705e/pkg/ui/view.blood). Bis dahin fängt im Prototyp nur der Canvas das Mausrad ab.
- [Ein Blood-Update bricht den Code] → Version festschreiben, Upgrades als eigene Changes.
- [Die Knotengröße muss vor dem Zeichnen bekannt sein] → Im Prototyp ist sie fest. Inhaltsabhängige Größen gehören in den Canvas-Change.
