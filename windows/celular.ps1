# Conversations started from the Claude app on this machine's `claude remote-control` server. They run
# outside herdr-core, so Herdr can't show them. local-bin/trazer-celular makes a tab for each.
# Their session ids are version 5 UUIDs (the server derives them); every other Claude id is version 4.
#   -List         JSON lines {id, cwd, title}: conversations with messages, changed in the last $Days days
#   -Take <id>    in that tab: waits for the server's copy to be idle, ends it, resumes the conversation here
#   -Close        ends the server's copies: the one a tab is taking over, and those idle for $Days days.
#                 The server runs in session 0, out of a tab's reach, so this runs as the task $task
#                 (S4U logon, like the server's): daily, and when -Take starts it. -DryRun: only print.
param([switch]$List, [string]$Take, [switch]$Close, [double]$Days = 14, [switch]$DryRun)
$task = 'Claude do celular (encerrar)'
$request = "$env:USERPROFILE\.claude\celular-assumir.txt"
$v5 = '^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[0-9a-f]{4}-[0-9a-f]{12}$'
$claude = "$env:USERPROFILE\.claude"
function Transcripts { Get-ChildItem "$claude\projects\*\*.jsonl" | Where-Object { $_.BaseName -match $v5 -and $_.Length } }
# The live server copy of a conversation. Session files can outlive their process.
function Copy-Of($id) {
  foreach ($f in Get-ChildItem "$claude\sessions\*.json") {
    $s = Get-Content -Raw -Encoding UTF8 $f.FullName -ErrorAction SilentlyContinue | ConvertFrom-Json
    if ($s.sessionId -ne $id -or $s.entrypoint -ne 'sdk-cli') { continue }
    if ((Get-Process -Id $s.pid -ErrorAction SilentlyContinue).Name -eq 'claude') { return $s }
  }
}

if ($List) {
  $out = foreach ($f in Transcripts | Where-Object LastWriteTime -gt (Get-Date).AddDays(-$Days)) {
    $cwd = $title = $null
    foreach ($line in [IO.File]::ReadLines($f.FullName)) {
      if (-not $line.Contains('"type":"user"')) { continue }
      $m = $line | ConvertFrom-Json
      if ($m.type -ne 'user' -or $m.isMeta) { continue }
      if (-not $cwd) { $cwd = $m.cwd }
      $c = $m.message.content
      $text = if ($c -is [string]) { $c } else { ($c | Where-Object type -eq 'text' | Select-Object -First 1).text }
      if ($text -and -not $text.StartsWith('<')) { $title = ($text -replace '\s+', ' ').Trim(); break }
    }
    if (-not $title) { continue } # nobody wrote in it
    [pscustomobject]@{ id = $f.BaseName; cwd = $cwd; title = $title.Substring(0, [Math]::Min(40, $title.Length)) } | ConvertTo-Json -Compress
  }
  # Bytes, since the console encoding would break accents.
  $b = [Text.Encoding]::UTF8.GetBytes((($out -join "`n") + "`n"))
  [Console]::OpenStandardOutput().Write($b, 0, $b.Length)
}
elseif ($Take) {
  if ($Take -notmatch $v5) { throw "not a phone conversation: $Take" }
  while (($s = Copy-Of $Take) -and $s.status -ne 'idle') {
    if (-not $told) { $told = $true; 'Esta conversa ainda esta trabalhando (ou esperando resposta) no celular. Abre aqui quando parar; Ctrl+C cancela.' }
    Start-Sleep 3
  }
  if ($s) {
    Set-Content $request $Take
    schtasks.exe /run /tn $task | Out-Null
    for ($i = 0; $i -lt 30 -and (Copy-Of $Take); $i++) { Start-Sleep 1 }
    # Two live copies would split the conversation.
    if (Copy-Of $Take) { throw 'A copia do celular nao fechou; nao abri aqui para nao dividir a conversa.' }
  }
  # From here on it is an ordinary Claude tab: the hooks keep cc.session.
  & "$env:LOCALAPPDATA\Programs\herdr-core\hc.exe" label $env:HC_TERMINAL_ID resume.cmd= "cc.session=$Take" | Out-Null
  & "$env:USERPROFILE\.local\bin\claude.exe" --resume $Take
}
elseif ($Close) {
  $ids = @(Transcripts | Where-Object LastWriteTime -lt (Get-Date).AddDays(-$Days) | ForEach-Object BaseName)
  if (Test-Path $request) { $ids += (Get-Content $request -TotalCount 1); if (-not $DryRun) { Remove-Item $request } }
  foreach ($id in $ids) {
    $s = Copy-Of $id
    if ($id -notmatch $v5 -or -not $s -or $s.status -ne 'idle') { continue }
    $line = "$(Get-Date -Format s) celular claude --resume $id"
    if ($DryRun) { "would close: $line"; continue }
    Stop-Process -Id $s.pid -Force
    Add-Content "$claude\fechar-parados.log" $line
  }
}
