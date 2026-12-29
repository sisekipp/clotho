# Machbarkeit: Node-Canvas auf Bloods `ui`

Stand: 29.12.2026, Blood 0.0.26, Commit `e48f9b9`. Der zugehörige Change ist [canvas-machbarkeit](../openspec/changes/canvas-machbarkeit/proposal.md), der Prototyp liegt unter [spikes/canvas](../spikes/canvas/README.md).

## Ergebnis

**Weiter mit Einschränkungen.** Ein Node-Editor auf `ui` funktioniert auf dem Desktop und im Browser mit demselben Code. Auf dem Desktop ist er schnell genug. In Chrome verfehlen Zoomen und Ziehen das Ziel: Das 95. Perzentil des Bildabstands lag in der letzten Messrunde bei 20 bis 21 ms statt höchstens 16,7 ms. Nach der [Entscheidungsregel im Design](../openspec/changes/canvas-machbarkeit/design.md) (16,7 bis 33 ms) heißt das: weiter, aber mit dieser Einschränkung.

Die Ursache in Chrome ist nicht geklärt. Während der letzten Runde lief auf dem Mac ein anderes Programm, das vermutlich die GPU belastete. Ein ungestörter Lauf steht aus.

## Messung

500 Knoten, 600 Kanten, 10 Sekunden je Szenario, drei Läufe. Gerät: Mac mini (Apple M4, 16 GB), macOS 27.0.1, Monitor mit 100 Hz, Chrome 158 mit WebGPU. Angegeben ist die Spanne über die drei Läufe in Millisekunden.

**Desktop**, 1280 × 800, 60 Eingaben pro Sekunde. Gemessen ist die Arbeit je Bild von der Eingabe bis zum Absenden an die GPU. Die GPU-Zeit ist nicht enthalten.

| Szenario | Mittel | 95. Perzentil | Maximum | verspätet von 1.800 |
|---|---|---|---|---|
| Verschieben, alle Knoten | 0,20–0,58 | 0,57–2,92 | 9,30 | 0 |
| Verschieben, mit Namen | 2,44–3,32 | 4,17–4,76 | 6,13 | 0 |
| Zoomen | 2,01–2,98 | 3,08–4,83 | 24,03 | 3 |
| Knoten ziehen | 1,86–2,62 | 3,64–4,10 | 5,80 | 0 |

**Chrome**, 1606 × 1223. „Arbeit“ ist die Zeit im Haupt-Thread, „Abstand“ die Zeit zwischen zwei Bildern. Bei 100 Hz sind 10 ms ideal, ein ausgelassenes Bild ergibt 20 ms.

| Szenario | Bilder pro Sekunde | Arbeit, 95. Perzentil | Abstand, 95. Perzentil |
|---|---|---|---|
| Leerlauf zum Vergleich | 100 | 0 | 10,8–11,0 |
| Verschieben, alle Knoten | 97–100 | 2,9–5,3 | 10,1–10,9 |
| Verschieben, mit Namen | 99–100 | 5,2–5,3 | 10,1–11,0 |
| Zoomen | 83 | 9,2–9,3 | 20,1–20,6 |
| Knoten ziehen | 69–91 | 3,0–4,3 | 20,0–20,9 |

**Frühere Runde** mit Commit `889944d`, also noch mit Namen bei jeder Zoomstufe: In einem von fünf Desktop-Läufen kamen beim Ziehen 466 von 600 Bildern zu spät. Das trat in keinem anderen Lauf auf. In dieser Zeit startete auf dem Mac ein anderes rechenintensives Programm, das ist eine mögliche, aber nicht bewiesene Erklärung. In Chrome lag das 95. Perzentil des Bildabstands beim Zoomen bei 20,9 bis 30 ms und beim Ziehen bei 20 bis 59 ms.

## Szenarien der Spec

| Anforderung | Desktop | Browser | Beleg |
|---|---|---|---|
| Freie Platzierung | erfüllt | erfüllt | Tests bei Zoom 0,5, 1 und 2,5, Bildschirmfotos |
| Knoten verschieben | erfüllt | erfüllt | Tests, Vergleichslauf |
| Ansicht verschieben | erfüllt | erfüllt | Tests, Vergleichslauf |
| Zoom um den Zeiger | erfüllt | erfüllt | Tests, Vergleichslauf |
| Scharfe Schrift | erfüllt | erfüllt | Test der Schriftgröße, Bildvergleich auf dem Mac |
| Trefferflächen folgen dem Zoom | erfüllt | erfüllt | Tests, Vergleichslauf |
| Knoten verbinden | erfüllt, von Hand noch offen | erfüllt | Tests, in Chrome mit simulierter Maus geprüft |
| Kanten vollständig | erfüllt | erfüllt | Test: 600 Kanten, kein verworfener Strich |
| Flüssige Bedienung | erfüllt, ohne GPU-Zeit | **nicht erfüllt** beim Zoomen und Ziehen | Messung oben |
| Gleiches Verhalten | erfüllt | erfüllt | `replay.mjs`: gleicher Endzustand bis auf das letzte Bit |

Die Tests laufen ohne Fenster gegen das echte Layout und die echte Eingabeverarbeitung von `ui`. Beide Plattformen benutzen denselben Code.

## Zoomstufen

Aufgenommen im Browser unter Linux, der hier ohne GPU zeichnet: [0,1](machbarkeit/zoom-0_1.png), [0,5](machbarkeit/zoom-0_5.png), [1](machbarkeit/zoom-1.png), [2](machbarkeit/zoom-2.png), [4](machbarkeit/zoom-4.png). Unter 0,3 fehlen die Namen absichtlich.

## Lücken in `ui` und wie wir damit umgehen

| Lücke | Umgang |
|---|---|
| Keine freie x/y-Platzierung | Knoten hängen an der rechten unteren Ecke eines Platzhalters. Funktioniert ohne Einschränkung. |
| `Style.scale` macht Schrift auf dem Mac unscharf | Knoten in der Zoomstufe anlegen, `scale` nur während der Zoombewegung. |
| Höchstens 256 Striche je Zeichenfläche | Höchstens 16 Kanten je Fläche. |
| Browser-Adapter ignoriert Mausrad mit Strg | Eigene Ergänzung in `app.js`. Mit simuliertem Strg-Mausrad geprüft, noch nicht auf einem Trackpad. |
| Kein Pinch auf dem Desktop | Offen. Zoom geht dort nur mit dem Mausrad oder durch Scrollen. |
| Browser-Adapter zeichnet je Mausrad-Ereignis zweimal | Offen, möglicher Ansatz für schnelleres Zoomen. |

## Folgen für die nächsten Changes

- **Kern ohne UI:** kann wie geplant kommen. Die Rechenlogik hing im Prototyp nicht an `ui`.
- **Canvas:** übernimmt die Platzierung und den Umgang mit Schrift. Die Bildzeit in Chrome gehört dort als eigene Aufgabe hinein, beginnend mit einer ungestörten Messung und einer Aufzeichnung der GPU-Zeit.
