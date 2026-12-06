---
type: Playbook
title: Install on a new machine
description: Steps to reproduce this Herdr setup on another computer.
tags: [install, onboarding]
status: stable
generated: { by: claude-code/claude-opus-5-5, at: 2026-11-12T16:00:00-03:00 }
---

# Install on a new machine

Prerequisites: Herdr app 0.1.13+ installed and started once (it creates `~/.config/herdr-app`), `git`, `patch`, `python3` >= 3.9. For Flockbook's helper: `rustup` (the build installs Rust 1.90.0 side by side). The Usage dialog needs `python3` and `curl`.

# Examples

    git clone <this repo> ~/herdr-config
    cd ~/herdr-config
    ./install.sh                     # dry run, then install, then switch to chowdr-herdr-ctrl

    # or step by step
    python3 herdrcfg.py install --dry-run
    python3 herdrcfg.py install --switch chowdr-herdr-ctrl

    # without Rust (Flockbook chat will say the helper is missing)
    python3 herdrcfg.py install --no-helpers --switch chowdr-herdr-ctrl

If the dry run lists conflicts, the machine already has files with those names that this repo did not install. Inspect them, then either rename them or rerun with `--force`, which backs them up as `*.bak-<time>`.

## Outside the Herdr home

`herdrcfg.py` only writes `~/.config/herdr-app`. Then run `./local-setup.sh`: it installs `local-bin/*` into `~/.local/bin` and `claude-hooks/*.sh` into `~/.claude/hooks` (a differing file is backed up as `.bak-<time>`), links `mdv`, lists missing programs and prints any hook missing from `~/.claude/settings.json`.

Checklist, in order:

1. Herdr app and `hc` (herdr-core) in `~/.local/bin`; `hc machine add <name>` for each other machine (on Windows: SSH key in `administrators_authorized_keys`, and its core started by a logon task, never over an elevated SSH).
2. `rustup` in the user only (`--no-modify-path`) for Flockbook; `export PATH=$HOME/.cargo/bin:$PATH` before `herdrcfg.py install`.
3. `./install.sh`, then `./local-setup.sh`.
4. Programs: `jq` (`retomar-claudes`), `btop` (sysstat click), `python3`. Optional: `glow` (Markdown Viewer's Glow tab).
5. Claude Code `~/.claude/settings.json`: hooks `SessionStart` and `UserPromptSubmit` → `sh ~/.claude/hooks/hc-session-label.sh`, `SessionEnd` → `sh ~/.claude/hooks/hc-session-end.sh` ([session labels](/architecture/session-labels-contract.md)); Usage's Connect wraps the `statusLine` (see [Agent usage](/architecture/agent-usage.md)).
6. Not in this repository, installed by their own projects: `herdr-auto-title` (user systemd service and `mods/auto-title`, from kryptamine/herdr-auto-title); a Windows machine's Claude hooks (Git Bash, see the session labels page; `SessionEnd` also runs `claude-hooks/hc-session-end.sh` with the hc path as its argument, as on the notebook: `"C:/Program Files/Git/bin/bash.exe" <USERPROFILE>/.claude/hooks/hc-session-end.sh <USERPROFILE as /c/Users/...>/AppData/Local/Programs/herdr-core/hc.exe`); Deskflow and the wl-clipboard 2.3.0 build.
7. A Windows machine that stays on: copy `windows/fechar-parados.ps1` and `windows/celular.ps1` to `%USERPROFILE%/.claude/hooks/` and run it daily from Task Scheduler, as the logged-on user and not elevated (`conhost.exe --headless powershell.exe -NoProfile -ExecutionPolicy Bypass -File <script>`). It closes Claude terminals idle or done for 5 days (`cc.state`, `cc.seq`); the conversations stay on disk and their ids go to `.claude/fechar-parados.log`. `-DryRun` only prints. A second task, `Claude do celular (encerrar)`, runs `celular.ps1 -Close -Days 5` daily with an S4U logon (the `claude remote-control` server's session, which a tab cannot reach): it ends phone conversations as old, and the one a tab is taking over.

On macOS the upstream `cmd-*` keys still apply. The Linux additions are harmless there.
