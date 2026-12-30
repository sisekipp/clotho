# Tasks

## 1. Events

- [ ] 1.1 `Flow.take_event` with right click, double click and dropped edges; done when the tests for "Report clicks" and "Report dropped edges" pass
- [ ] 1.2 Hovering on request; done when the tests for "Tell what is under the pointer" pass and its cost with 500 nodes is in `docs/canvas.md`

## 2. Moving and keys

- [ ] 2.1 Pan at the border with a timer; done when the tests for "Pan at the border" pass
- [ ] 2.2 Arrow keys; done when the tests for "Move with the arrow keys" pass
- [ ] 2.3 Replaceable shortcuts; done when the tests for "Change shortcuts" pass
- [ ] 2.4 Wheel and middle button; done when the tests for "Wheel and middle button" pass

## 3. Browser

- [ ] 3.1 Right button, middle button, arrow keys and all other keys in `app.js`; done when a script with real input events in Chromium passes, and text fields still get their own keys
- [ ] 3.2 Two fingers and long press; done when the scenarios for "Touch" pass with the touch emulation of Chromium

## 4. Completion

- [ ] 4.1 Menu, double click and dropped edges in `examples/flow`; done when they were tried by hand on the Mac and in Chrome
- [ ] 4.2 Extend `replay.mjs` with a right click, arrow keys and panning at the border; done when the native and the WebAssembly build report the same end state
- [ ] 4.3 Describe it in the README; done when the code shown compiles unchanged

## Workflow follow-up

- After acceptance, archive this change.
