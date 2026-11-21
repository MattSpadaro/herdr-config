#!/bin/sh
# Claude Code hook (SessionEnd): when you quit Claude on purpose (/exit, ctrl+d),
# drop this terminal's cc.session so retomar-claudes won't reopen it.
# Shutdowns and kills end with another reason and keep the label.
[ -n "$HC_TERMINAL_ID" ] || exit 0
grep -q '"reason"[[:space:]]*:[[:space:]]*"prompt_input_exit"' || exit 0
hc label "$HC_TERMINAL_ID" cc.session= cc.transcript= >/dev/null 2>&1
exit 0
