---
type: Reference
title: Visual style
description: The owner's visual choices for this Herdr setup, collected from what he asked for, kept and rejected, so a new change looks right the first time.
tags: [style, ui, design]
status: stable
generated: { by: claude-code/claude-opus-5-5, at: 2026-11-21T12:30:00-03:00 }
---

# Visual style

Choices the owner made while building this setup (2026-11-18 to 2026-11-21). Follow them by default. When a change needs a choice not listed here, show it (screenshot or mock) before settling it, and add the decision here.

## Base

- Theme **Monokai** (`theme: monokai`). Every color in a mod comes from `theme()` (`foreground`, `muted`, `dim`, `accent`, `surface`, `raised`, `hover`, `selected`, `border`, `working`, `blocked`, `done`, `idle`). Hard-coded colors only for the status palettes below.
- Code, docs and commits in English; **text the owner reads in his own menus is Portuguese** (Espiar, Arquivar, Marcar como não lida, PRÉ-VISUALIZAÇÃO). Labels that came in English from upstream (Board, Split, Usage) stay English.

## Status colors

| State | Board column | Peek border (outside → inside, 3 px) |
|---|---|---|
| Needs you / Failed | blocked | pink `#db2777 → #ec4899 → #f472b6` |
| Working | working | orange `#ea580c → #f97316 → #fb923c` |
| Done / Idle | done | lilac `#8b5cf6 → #a78bfa → #c4b5fd` |

A color says what state something is in; the owner rejected "opposite" colors chosen for contrast.

## Controls

- **Pane lights** (Mac-style): 8 px dots with a hover halo; press squeezes, release springs past size and back; the command runs as it settles. Yellow = whole window / back, green with ↗ = go to the agent, blue with ✕ = close only this preview, red with ✕ = close the pane.
- **Chips** for modes (Board / Split / Terminal, Terminal / Chat): 27 px high, rounded 6, selected = `selected` background with an `accent` border and text.
- **Panel toggles are icon buttons**, not text chips: 27 × 27, the panel's own icon (Usage = `gauge.svg`, the meter its header shows; Artifacts = `artifact.svg`), placed after Terminal / Chat, lit (`selected` + `accent`) while that panel shows. One way to open and close a panel: when a toggle exists, the panel has no close button of its own.
- **Focus timer** comes first, before Terminal / Chat: a 27 × 27 clock icon button that turns, while running, into a lit chip with the countdown and the task (`24:13 · revisar ADRs`). The timer itself is a window the owner drags anywhere; the end alarm repeats until he clicks to stop it.
- Tooltips on icon-only buttons. **No tooltip that repeats text already on screen** (rejected on the card menu summary).
- Destructive actions (Fechar agente) go through the `confirm` dialog.

## Layout and spacing

- Panels on the right are cards: rounded 10, 1 px `border`, `background` fill, inside the 8 px panel padding.
- Inside a panel, one side padding for header and every section (Usage: 14 px); header controls share one height (22 px inside the Usage header).
- Text that would be cut gets a shorter form, with the long form in a tooltip (Usage reset: `4h 33m`, `Wed 06:00`), never an ellipsis in the middle of a value.
- Something that previews another thing opens **exactly over it, at its size** (the peek over the live terminal), is movable by its header and resizable from every edge and corner with the matching cursor.

## Cards (board)

- 86 px high, square left edge carrying a 5 px bar in the column color, rounded right corners (7).
- Unseen: a faint wash of the column color (`color + "1a"`); focused: a ring in the column color.
- Menus show the summary first (recap, else the first paragraph of the last reply), at most 3 lines, then the actions.

## Motion

- Subtle and slow rather than snappy: hover nudges 1 px and springs back (~130 ms); a card moving to a new slot slides in ~650 ms; a column change folds out and draws in over ~1.6 s.
- Animations must not jump at the end or overshoot under app zoom (sizes in zoom-aware units).
