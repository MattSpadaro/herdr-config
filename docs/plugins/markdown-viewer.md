---
type: Herdr Plugin
title: Markdown Viewer
description: Mod pane that renders a Markdown file with live reload, or lists the Markdown files around the focused pane; opened with Ctrl+Alt+M or the mdv helper.
tags: [markdown, preview, pane]
status: draft
generated: { by: claude-code/claude-opus-5-5, at: 2026-11-21T11:45:00-03:00 }
resource: https://github.com/seshness/herdr-markdown-viewer
sources:
  - id: mdv-readme
    resource: plugins/markdown-viewer/upstream/README.md
    title: herdr-markdown-viewer README.md
  - id: mdv-recipe
    resource: plugins/markdown-viewer/upstream/RECIPE.md
    title: herdr-markdown-viewer RECIPE.md
---

# Markdown Viewer

Pinned at `33eed6b98bc7dadbc8fd6995877a36355a799625` (branch `main`) of `seshness/herdr-markdown-viewer`, MIT.

## Use

- **Ctrl+Alt+M** (`config/keys.json`, `layout:chowdr-herdr-ctrl`): `pane.split` right with the `markdown-viewer` mod and no file, which shows a tree of the Markdown files of the focused pane's git repo (or up to four folder levels). A click shows a file in the same pane; ← goes back.
- **`mdv [file.md]`** in a terminal: the helper is installed at `<home>/markdown-viewer/bin/mdv` and linked by hand into `~/.local/bin/mdv` (not managed by `herdrcfg.py`).
- Rendered / Glow (only when `glow` is installed on the file's machine) / Source, and ↻. The open file reloads when it changes; another machine's file is re-read every 3 s.

It is not hosted in the base layout: it opens as a mod pane in the tab.

## Patches

None.
