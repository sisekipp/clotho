---
title: Clotho documentation
description: What Clotho is, how it thinks, and which page answers which question.
section: Start here
order: 1
---

Clotho is a library for the language [Blood](https://github.com/anomalyco/blood). With it you build **node editors**: boxes that people
drag around, connected by lines that they draw. Programs for sound, pictures, automation and data often work this way.

It runs in a window and in the browser, from the same code.

## The five words

| | |
| --- | --- |
| **Node** | A box on the canvas. It carries your data, and you draw what is inside. |
| **Handle** | A dot at the side of a node where a line begins (a *source*) or ends (a *target*). |
| **Edge** | A line from a source to a target. It can carry data too. |
| **Canvas** | The area where all of this shows. People pan and zoom it. |
| **Flow** | What you keep in the state of your program: the graph, the view, the selection, and what can be undone. |

## How it works together

```mermaid
flowchart LR
  A[Flow in your state] --> B[clotho.canvas draws it]
  B --> C[clotho.Msg arrives in on]
  C --> D[Flow.update changes it]
  D --> A
```

That is how every program with Blood's `ui` works: `draw` shows the state, and `on` changes it. Clotho adds one thing to your state, one
call to `draw` and one message to `on`.

There are two packages. `clotho_core` is the graph and everything that can be done with it, without a screen. `clotho` draws it and turns
mouse, keyboard and fingers into changes. Whatever a person can do with the mouse, your program can do with `flow.editor`.

## Where to begin

1. [Install Clotho](installation.md)
2. [Build your first editor](first-editor.md)
3. [Put it into a web page](browser.md)

You know React Flow: read [what is called what](coming-from-react-flow.md).

## What do you want to do?

| | |
| --- | --- |
| Let people resize, lock or hide a node | [Nodes](nodes.md) |
| Show what a line means | [Edges](edges.md) |
| Allow only connections that make sense | [Handles and rules](connecting.md) |
| Put nodes into nodes | [Groups](groups.md) |
| Add a minimap, a grid or other colors | [The canvas](canvas.md) |
| Open a menu on a right click | [Input and events](input.md) |
| Arrange a graph that your program made | [Automatic layout](layout.md) |
| Store the graph in a file | [Saving and loading](saving.md) |

## How finished is it?

> [!WARNING]
> Clotho is an early version, and its API will still change. Blood itself is
> [early pre-alpha](https://github.com/anomalyco/blood#readme). Each version of Clotho belongs to one version of Blood.

[Where it works](platforms.md) says what was tested on which system and what was not.
