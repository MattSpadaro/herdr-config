---
type: Herdr Plugin
title: sysstat
description: CPU, memory and GPU of the shown space's machine in a 28 px bar under the base layout; a click opens btop.
tags: [system, monitor, bar]
status: stable
generated: { by: claude-code/claude-opus-5-5, at: 2026-11-21T12:20:00-03:00 }
resource: https://github.com/DarkoKuzmanovic/herdr-mods/tree/main/sysstat
sources:
  - id: sysstat-recipe
    resource: plugins/sysstat/upstream/sysstat/RECIPE.md
    title: sysstat RECIPE.md
---

# sysstat

Pinned at `3d5460279c8c` (branch `main`) of `DarkoKuzmanovic/herdr-mods`, MIT. Only `sysstat/mods/sysstat` is vendored (not its test file). Installed by hand on 2026-11-19 and taken into the repository on 2026-11-21, unchanged.

Hosted as the `sysstat` root block of the base layout (see [Base layout](/architecture/base-layout.md)). A click opens `btop` (else `htop`, else `top`) in a new tab; install `btop` with `dnf`.

## Patches

None.
