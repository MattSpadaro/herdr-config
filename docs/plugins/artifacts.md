---
type: Herdr Plugin
title: Artifacts
description: Panel listing the claude.ai artifacts and web links each Claude Code conversation published; a child of the base layout's panel-body stack.
tags: [artifacts, claude-code, links, panel]
status: draft
generated: { by: claude-code/claude-opus-5-5, at: 2026-11-21T11:45:00-03:00 }
resource: https://github.com/jmoyers/herdr-artifacts
sources:
  - id: artifacts-readme
    resource: plugins/artifacts/upstream/README.md
    title: herdr-artifacts README.md
  - id: artifacts-recipe
    resource: plugins/artifacts/upstream/RECIPE.md
    title: herdr-artifacts RECIPE.md
---

# Artifacts

Pinned at `7d85899ae8f609e81bbefd81dcdbcd21076c2eb2` (branch `main`) of `jmoyers/herdr-artifacts`, MIT. Only the `artifacts/` mod folder is vendored; its `patches/` (a clone of the shipped `tabs` mod and the `main` layout) are not used.

## In the base layout

The `artifacts` block is a child of the `panel-body` stack, beside `files`, `changes`, `asks` and `usage`. It is opened by the artifact icon button after Terminal / Chat in `chowdr-herdr-ctrl` (see [Chat view](/architecture/chat-view.md)).

## What it shows

For the selected agent (or, with Space, every agent of the space): every artifact its Claude Code conversation published, with version and age, and a folded Links section with the web links the agent wrote. A click opens the URL in the system browser; hovering shows a copy button. A search box covers both.

`artifacts.py` maps a terminal to its session through `hc get` (foreground pid) and `~/.claude/sessions/<pid>.json`, then parses the transcript, caching by size and mtime in `~/.cache/herdr-artifacts`. It runs every 4 s and on every status change of the shown agents.

## Limits

- Local only: terminals on another machine (another machine) show no session, since their transcripts live there.
- A new session has no transcript until its first message.

## Patches

None.
