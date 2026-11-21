#!/bin/sh
# The pieces of this setup that live outside ~/.config/herdr-app, which herdrcfg.py does not
# install: local-bin/* into ~/.local/bin, claude-hooks/* into ~/.claude/hooks. A file that
# differs is backed up as <file>.bak-<time> first. Then it checks the programs they need and
# that ~/.claude/settings.json runs the hooks. Linux/macOS (Fedora). Run again after changes.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
stamp=$(date +%Y%m%d-%H%M%S)

put() { # put <src> <dst dir>
  dst="$2/$(basename "$1")"
  mkdir -p "$2"
  if [ -f "$dst" ] && ! cmp -s "$1" "$dst"; then cp -p "$dst" "$dst.bak-$stamp"; echo "backup   $dst.bak-$stamp"; fi
  cmp -s "$1" "$dst" 2>/dev/null && return
  install -m 755 "$1" "$dst"; echo "install  $dst"
}
for f in "$here"/local-bin/*; do put "$f" "$HOME/.local/bin"; done
for f in "$here"/claude-hooks/*.sh; do put "$f" "$HOME/.claude/hooks"; done
# mdv comes with the Markdown Viewer plugin (installed by herdrcfg.py); put it on PATH.
[ -e "$HOME/.local/bin/mdv" ] || { ln -s "$HOME/.config/herdr-app/markdown-viewer/bin/mdv" "$HOME/.local/bin/mdv"; echo "link     ~/.local/bin/mdv"; }

missing=
for p in hc herdr-app jq python3 btop; do command -v "$p" >/dev/null 2>&1 || missing="$missing $p"; done
[ -z "$missing" ] || echo "missing programs:$missing (btop: sudo dnf install btop)"

s="$HOME/.claude/settings.json"
for h in "SessionStart hc-session-label.sh" "UserPromptSubmit hc-session-label.sh" "SessionEnd hc-session-end.sh"; do
  ev=${h% *}; sh_=${h#* }
  python3 -c 'import json,sys; s=json.load(open(sys.argv[1])); sys.exit(0 if any(sys.argv[3] in (h.get("command") or "") for m in s.get("hooks",{}).get(sys.argv[2],[]) for h in m.get("hooks",[])) else 1)' "$s" "$ev" "$sh_" 2>/dev/null \
    || echo "add to $s: hooks.$ev -> {\"type\": \"command\", \"command\": \"sh ~/.claude/hooks/$sh_\"}"
done
echo "done"
