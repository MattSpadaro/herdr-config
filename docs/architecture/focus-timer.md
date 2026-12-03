---
type: Architecture
title: Focus timer
description: The repository-owned focus-timer mod - a clock button before Terminal / Chat that opens a movable countdown window with a task, presets and pause, and rings until silenced.
tags: [timer, focus, mod]
status: draft
generated: { by: claude-code/claude-opus-5-5, at: 2026-12-02T15:00:00-03:00 }
resource: config/mods/focus-timer/main.js
---

# Focus timer

A clock icon button sits first in the `view-switch` block (`chowdr-herdr-ctrl`), before Terminal / Chat. Clicking it opens `focus-timer` as a Herdr window (`kind: "window"`, `key: "focus-timer"`): dragged by any spot that is not a control, it stays where dropped and reopens there. Its ✕ closes it; the timer keeps running.

| State | Button | Popup |
|---|---|---|
| Idle | clock icon, 27 px high | "No que vou focar" field, presets 25 / 50 / 90 min, − / + in 5 min steps (5 to 240), Começar (Enter in the field starts too) |
| Running or paused | 27 px chip lit like a selected toggle: `24:13 · task` (task cut to 24 characters, full text in the tooltip) | the task, the countdown, a progress bar, Pausar / Continuar, +5, Parar |

| Ringing | chip `Acabou! · parar`; clicking it silences the alarm | "Acabou!" and Parar alarme |

When the countdown reaches zero, `chowdr-herdr-ctrl` switches the state to ringing, posts a `notify` ("Foco concluído", the task as body) and opens the window. While ringing it plays the `done` sound every 2.5 s, until Parar alarme or the chip clears the state. All of this runs in its existing 200 ms tick, so it works with the window closed. The window's buttons read the state when clicked, so a click after the end does nothing.

## Shared state

`shared("focus-timer.state")`, written by both mods (both repository-owned):

- running: `{ task, total, ends }` (`ends` epoch ms)
- paused: `{ task, total, left }` (`left` ms)
- ringing: `{ task, total, ringing: true }`
- idle: `null`

`total` is the full length in ms, for the progress bar. `shared.json` persists, so a running timer survives an app restart; one whose end passed while the app was closed rings as soon as the app opens. `remaining()` and `clock()` are copied in both mods, since mods cannot import across folders; keep them identical.

`mod.json` carries an `overlay` spec, so `herdr-app do mod.open --name focus-timer` opens it too (as a popup). No key is bound.
