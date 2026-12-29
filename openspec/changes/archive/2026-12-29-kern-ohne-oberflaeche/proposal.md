# Proposal

## Why

Der Prototyp hat gezeigt, dass Bloods `ui` für Clotho trägt, aber sein Datenmodell ist zum Wegwerfen: Knoten sind nur Positionen, Kanten hängen an Listenplätzen, und nichts lässt sich löschen oder rückgängig machen. Bevor der eigentliche Canvas entsteht, braucht Clotho einen Kern, auf den sich Anwendungen und spätere Oberflächen verlassen können.

## What Changes

- Ein neues Paket `clotho_core` ohne Abhängigkeit von `ui` entsteht. Es läuft damit auch in Tests, auf Servern und später im Terminal.
- **Graph:** Knoten mit Position, Größe, Anschlüssen und eigenen Daten der Anwendung, Kanten zwischen Anschlüssen, dauerhaft gültige Kennungen und Regeln für erlaubte Verbindungen.
- **Rückgängig und Wiederholen:** Jede Änderung am Graphen ist umkehrbar. Zusammengehörige Änderungen, etwa ein ganzer Ziehvorgang, zählen als ein Schritt.
- **Auswahl:** einzelne und mehrere Knoten und Kanten, Auswahl per Rechteck, Löschen der Auswahl.
- **Ansicht:** Umrechnung zwischen Welt und Bild, Verschieben, Zoom um einen Punkt und Einpassen des Graphen.

Nicht Teil dieses Changes:

- Zeichnen, Mausgesten und Tastenkürzel, das übernimmt der folgende Change für den Canvas
- Speichern und Laden als Datei
- verschachtelte Knoten, Gruppen und Auto-Layout
- gemeinsames Bearbeiten durch mehrere Personen
- Veröffentlichung als fertiges Paket und Zusagen zur Stabilität der API
- Änderungen am Prototyp unter `spikes/canvas/`

## Capabilities

### New Capabilities

- `graph-model`: Aufbau und Änderung eines Graphen aus Knoten, Anschlüssen und Kanten mit Regeln, die ihn immer gültig halten.
- `edit-history`: Rückgängig machen und Wiederholen von Änderungen am Graphen in sinnvollen Schritten.
- `selection`: Auswahl von Knoten und Kanten und das Löschen des Ausgewählten.
- `viewport`: Ausschnitt und Zoomstufe, mit denen der Graph betrachtet wird.

### Modified Capabilities

Keine. `node-canvas` aus dem Change `canvas-machbarkeit` beschreibt das Verhalten der Oberfläche und bleibt unverändert.

## Impact

- **Code:** neues Paket unter `pkg/clotho_core/` und ein Beispiel unter `examples/kern/`, beide als Mitglieder in `workspace.blood`.
- **Abhängigkeiten:** keine neuen. Das Paket braucht nur Bloods Standardbibliothek in Version 0.0.26 und keine Systemrechte.
- **Folge-Changes:** Der Canvas für Desktop und Web baut auf diesem Kern auf und ersetzt den Prototyp. Er bekommt den Paketnamen `clotho`.
