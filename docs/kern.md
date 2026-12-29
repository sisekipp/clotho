# Messbericht zum Kern

Stand: 30. Dezember 2026, Commit [`88b8329`](https://github.com/sisekipp/clotho/tree/88b8329), Blood 0.0.26. Gehört zum Change [`kern-ohne-oberflaeche`](../openspec/changes/archive/2026-12-29-kern-ohne-oberflaeche/proposal.md).

**Ergebnis:** Der Kern hält alle Zeitgrenzen der Specs ein, und alle 31 Tests bestehen auf dem Mac und unter Linux.

## Zeiten auf dem Referenzgerät

Mac mini mit M4, Release-Build, 10.000 Knoten und 12.000 Kanten. Jeder Wert ist die langsamste von 50 Runden.

| Änderung | Lauf 1 | Lauf 2 | Lauf 3 | Grenze |
|---|---:|---:|---:|---:|
| Knoten verschieben | 0,001 ms | 0,002 ms | 0,001 ms | 4 ms |
| Verbinden | 0,18 ms | 0,06 ms | 0,07 ms | 4 ms |
| Knoten löschen | 0,18 ms | 0,18 ms | 0,18 ms | 4 ms |
| Löschen rückgängig machen | 0,31 ms | 0,15 ms | 3,12 ms | 4 ms |
| Alles löschen | 3,6 ms | 1,2 ms | 19,1 ms | 100 ms |
| Alles löschen rückgängig machen | 2,7 ms | 0,3 ms | 0,6 ms | 100 ms |

Der Mac war dabei durch andere Programme stark ausgelastet (Load Average 21 bis 23). Die beiden Ausreißer in Lauf 3 kommen vermutlich daher, belegt ist das nicht.

Nachmessen:

```sh
blood build kern_cli --release -o target/kern
./target/kern bench
```

## Browser

[`kern.replay()`](../examples/kern/replay.blood) spielt eine feste Folge aus Verschieben, Auswählen, Löschen, Rückgängig, Wiederholen und Einpassen auf 300 Knoten ab. Unter Linux enden der native Build und WebAssembly (in Node ausgeführt) im selben Zustand, der Mac kommt nativ auf denselben Wert. Zeiten im Browser sind nicht gemessen.

```sh
blood build kern_web --cdylib --release --target wasm32-unknown-unknown -o target/kern.wasm
node examples/kern/web/replay.mjs
```

## Tests

Die Szenarien der Specs stehen in [`editor_tests.blood`](../pkg/clotho_core/editor_tests.blood), [`selection_tests.blood`](../pkg/clotho_core/selection_tests.blood) und [`viewport_tests.blood`](../pkg/clotho_core/viewport_tests.blood), die Zeitgrenzen prüft die Messung oben. Ein [Zufallstest](../pkg/clotho_core/random_tests.blood) führt 10.000 gemischte Schritte aus und vergleicht nach jedem den Graphen mit dem erwarteten Zustand.
