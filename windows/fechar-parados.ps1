# Closes the Claude terminals of this Windows machine that have been stopped for $Days days, to free memory.
# Stopped: the hooks' labels say cc.state idle or done, and cc.seq (ms, the last state change) is that old.
# Also a phone conversation's tab nobody opened (resume.cmd). Phone conversations outside herdr-core: celular.ps1 -Close.
# Working, waiting for an answer (blocked), unlabelled and shell-only terminals stay.
# The conversation stays on disk: claude --resume. Log: ~/.claude/fechar-parados.log. -DryRun: only print.
param([double]$Days = 5, [switch]$DryRun)
$hc = "$env:LOCALAPPDATA\Programs\herdr-core\hc.exe"
$limit = [DateTimeOffset]::UtcNow.AddDays(-$Days).ToUnixTimeMilliseconds()
$list = & $hc ls --json | Out-String | ConvertFrom-Json
foreach ($a in $list.terminals | ForEach-Object { $_.address }) { # not .terminals.address: arrays have an Address method
  if (-not $a -or $a.Contains('/')) { continue } # another machine's
  $t = & $hc get $a --json | Out-String | ConvertFrom-Json
  $seq = 0L
  if (($t.foreground.name -ne 'claude.exe' -and $t.labels.'resume.cmd' -notlike '*celular.ps1*') -or $t.labels.'cc.state' -notin 'idle', 'done') { continue }
  if (-not [long]::TryParse($t.labels.'cc.seq', [ref]$seq) -or $seq -le 0 -or $seq -gt $limit) { continue }
  $line = "$(Get-Date -Format s) $a claude --resume $($t.labels.'cc.session')"
  if ($DryRun) { "would close: $line"; continue }
  & $hc kill $a | Out-Null
  if ($LASTEXITCODE) { $line += ' FAILED' }
  Add-Content "$env:USERPROFILE\.claude\fechar-parados.log" $line
  $line
}
