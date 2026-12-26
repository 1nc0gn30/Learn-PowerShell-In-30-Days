export const PS_DRILL_STORAGE_KEY = 'ps30-commute-drill-v1';

export const DEFAULT_PS_DRILL_STATE = {
  cards: {},
  totalReviewed: 0,
  totalCorrect: 0,
  drillXp: 0,
  sessionStreak: 0,
  bestSessionStreak: 0,
};

export function loadPsDrillState() {
  if (typeof window === 'undefined') return DEFAULT_PS_DRILL_STATE;
  try {
    const raw = localStorage.getItem(PS_DRILL_STORAGE_KEY);
    if (!raw) return DEFAULT_PS_DRILL_STATE;
    const parsed = JSON.parse(raw);
    return {
      cards: parsed?.cards && typeof parsed.cards === 'object' ? parsed.cards : {},
      totalReviewed: Number(parsed?.totalReviewed) || 0,
      totalCorrect: Number(parsed?.totalCorrect) || 0,
      drillXp: Number(parsed?.drillXp) || 0,
      sessionStreak: Number(parsed?.sessionStreak) || 0,
      bestSessionStreak: Number(parsed?.bestSessionStreak) || 0,
    };
  } catch {
    return DEFAULT_PS_DRILL_STATE;
  }
}

export function savePsDrillState(state) {
  try {
    localStorage.setItem(PS_DRILL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export function applyPsSm2Review(prev, cardId, rating, now = Date.now()) {
  const existing = prev.cards[cardId] ?? {
    box: 1,
    reps: 0,
    intervalDays: 0,
    easeFactor: 2.5,
    nextReviewAt: 0,
    lapses: 0,
  };

  const dayMs = 86_400_000;
  let nextCard;
  let xpDelta = 5;
  let isCorrect = false;

  if (rating === 'again') {
    nextCard = {
      box: 1,
      reps: 0,
      intervalDays: 0,
      easeFactor: Math.max(1.3, Number((existing.easeFactor - 0.2).toFixed(2))),
      nextReviewAt: now + 60_000,
      lapses: existing.lapses + 1,
    };
  } else if (rating === 'good') {
    isCorrect = true;
    xpDelta = 15;
    const reps = existing.reps + 1;
    const intervalDays =
      reps === 1 ? 1 : reps === 2 ? 3 : Math.max(4, Math.round(existing.intervalDays * existing.easeFactor));
    nextCard = {
      box: Math.min(5, existing.box + 1),
      reps,
      intervalDays,
      easeFactor: existing.easeFactor,
      nextReviewAt: now + intervalDays * dayMs,
      lapses: existing.lapses,
    };
  } else {
    isCorrect = true;
    xpDelta = 25;
    const reps = existing.reps + 1;
    const ef = Math.min(3.0, Number((existing.easeFactor + 0.15).toFixed(2)));
    const intervalDays =
      reps === 1 ? 4 : reps === 2 ? 8 : Math.max(10, Math.round(existing.intervalDays * ef * 1.25));
    nextCard = {
      box: Math.min(5, existing.box + 2),
      reps,
      intervalDays,
      easeFactor: ef,
      nextReviewAt: now + intervalDays * dayMs,
      lapses: existing.lapses,
    };
  }

  const nextStreak = isCorrect ? prev.sessionStreak + 1 : 0;

  return {
    xpDelta,
    next: {
      cards: { ...prev.cards, [cardId]: nextCard },
      totalReviewed: prev.totalReviewed + 1,
      totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
      drillXp: prev.drillXp + xpDelta,
      sessionStreak: nextStreak,
      bestSessionStreak: Math.max(prev.bestSessionStreak, nextStreak),
    },
  };
}

export function getDuePsCards(deck, state, now = Date.now()) {
  return deck.filter((card) => {
    const meta = state.cards[card.id];
    return !meta || meta.nextReviewAt <= now;
  });
}

export const PS_DRILL_CARDS = [
  {
    id: 'ps-object-pipe',
    category: 'Pipelines',
    prompt: 'What fundamentally makes the PowerShell pipeline different from Bash/Unix text pipes?',
    code: 'Get-Process | Where-Object CPU -gt 50 | Sort-Object CPU -Descending',
    answer: 'PowerShell passes live **.NET objects** (with typed properties and methods) down the pipeline — not plain text lines.',
    snippet: 'Get-Service | Get-Member  # inspect exact object type, properties & methods',
    gotcha: 'Never pipe `Format-Table` into `Export-Csv` — `Format-*` destroys rich objects and emits formatting stubs!',
    choices: [
      'Passes typed .NET objects with properties/methods rather than raw text streams',
      'Runs every stage sequentially on a remote domain controller',
      'Requires JSON serialization between every cmdlet',
      'Only supports up to 3 piped stages',
    ],
    correctIndex: 0,
  },
  {
    id: 'ps-filter-left',
    category: 'Pipelines',
    prompt: 'What does the PowerShell rule **"Filter Left, Format Right"** mean in practice?',
    code: 'Get-ADUser -Filter "Department -eq \'IT\'" | Select-Object Name, SamAccountName',
    answer: 'Filter as early as possible using the provider/cmdlet’s `-Filter` parameter (server-side) before piping, and only run `Format-Table`/`Format-List` at the very end for display.',
    snippet: 'Get-ChildItem -Path C:\\Logs -Filter *.log -Recurse',
    gotcha: 'Fetching 50,000 AD users with `-Filter *` and piping to `Where-Object` hammers the domain controller.',
    choices: [
      'Use provider `-Filter` as far left as possible and `Format-*` only at the far right',
      'Always sort objects before filtering',
      'Put `Format-Table` before `Export-Csv`',
      'Write cmdlet names on the left and variables on the right',
    ],
    correctIndex: 0,
  },
  {
    id: 'ps-eq-vs-assign',
    category: 'Syntax & Gotchas',
    prompt: 'Which comparison operators check equality and case-sensitive equality in PowerShell?',
    code: '"Admin" -eq "admin"   # $true\n"Admin" -ceq "admin"  # $false',
    answer: '`-eq` is case-INSENSITIVE by default! Prefix with `c` (`-ceq`, `-clike`, `-cmatch`) for case-sensitive checks; `=` is strictly assignment.',
    snippet: 'if ($env -ceq "PROD") { Write-Warning "Production target!" }',
    gotcha: 'Writing `if ($x = 5)` assigns `5` to `$x` instead of comparing — always use `-eq`, `-ne`, `-gt`, `-lt`!',
    choices: [
      '`-eq` (case-insensitive) and `-ceq` (case-sensitive)',
      '`==` and `===`',
      '`=` and `==`',
      '`-is` and `-exact`',
    ],
    correctIndex: 0,
  },
  {
    id: 'ps-array-filter',
    category: 'Syntax & Gotchas',
    prompt: 'What does `@(1, 2, 3, 2) -eq 2` return in PowerShell?',
    code: '@(1, 2, 3, 2) -eq 2',
    answer: 'It **filters** the array and returns `@(2, 2)` — NOT a boolean `$true`/`$false`! When the LHS is a collection, comparison operators act as filters.',
    snippet: 'if ($null -eq $items) { ... }  # Put $null on the LEFT to avoid array-filter trap!',
    gotcha: 'ALWAYS write `$null -eq $var` (not `$var -eq $null`) so empty arrays don’t evaluate unexpectedly!',
    choices: [
      'Returns matching elements `@(2, 2)` (acts as a filter)',
      'Returns `$true`',
      'Returns `$false`',
      'Throws InvalidOperationException',
    ],
    correctIndex: 0,
  },
  {
    id: 'ps-psitem',
    category: 'Pipelines',
    prompt: 'Inside `Where-Object { ... }` or `ForEach-Object { ... }`, what does `$_` (or `$PSItem`) represent?',
    code: 'Get-Process | Where-Object { $_.WorkingSet64 -gt 200MB }',
    answer: 'The **current pipeline object** being processed in this iteration (`$_` and `$PSItem` are identical aliases).',
    snippet: 'Get-ChildItem *.log | ForEach-Object { "$($_.Name): $($_.Length) bytes" }',
    gotcha: 'PowerShell natively supports size literals: `1KB`, `1MB`, `1GB`, `1TB`!',
    choices: [
      'The current object flowing through the pipeline',
      'The exit code of the previous command',
      'The script’s file path',
      'All remaining parameters passed to a function',
    ],
    correctIndex: 0,
  },
  {
    id: 'ps-splatting',
    category: 'Scripting',
    prompt: 'How do you pass a hashtable of parameters cleanly into a cmdlet using **splatting**?',
    code: '$params = @{ Path = "C:\\Logs"; Filter = "*.log"; Recurse = $true }\nGet-ChildItem @params',
    answer: 'Use the `@` sigil (`@params`) instead of `$params` — PowerShell maps each key/value pair to the matching named parameters.',
    snippet: '$mail = @{ To = "ops@corp.local"; Subject = "Alert"; Body = $msg }\nSend-MailMessage @mail',
    gotcha: 'Passing `$params` (dollar sign) passes the hashtable as a single positional arg instead of splatting!',
    choices: [
      'Use `@params` (at-sign) instead of `$params`',
      'Use `...$params` spread syntax',
      'Pipe `$params | Cmdlet`',
      'Wrap with `Expand-Hash $params`',
    ],
    correctIndex: 0,
  },
  {
    id: 'ps-erroraction',
    category: 'Scripting',
    prompt: 'Why does a `try { Get-Item C:\\missing } catch { ... }` block NOT catch the error by default?',
    code: 'try {\n  Get-Item C:\\missing -ErrorAction Stop\n} catch {\n  Write-Warning $_.Exception.Message\n}',
    answer: 'Most cmdlet errors are **non-terminating**; `try/catch` only intercepts **terminating** errors unless you pass `-ErrorAction Stop` (or set `$ErrorActionPreference = "Stop"`).',
    snippet: 'Get-Content $path -ErrorAction Stop',
    gotcha: 'One of the #1 real-world PowerShell scripting bugs — always add `-ErrorAction Stop` inside `try`!',
    choices: [
      'Non-terminating errors bypass `catch` unless `-ErrorAction Stop` is set',
      '`Get-Item` silently creates missing files',
      '`try/catch` only works in PowerShell 7+',
      'You must use `trap` instead of `catch` for cmdlets',
    ],
    correctIndex: 0,
  },
  {
    id: 'ps-whatif',
    category: 'Safety & Ops',
    prompt: 'How do you dry-run a destructive command like `Stop-Process` or `Remove-Item` without executing changes?',
    code: 'Get-ChildItem *.tmp -Recurse | Remove-Item -WhatIf',
    answer: 'Append `-WhatIf` (supported by every cmdlet implementing `SupportsShouldProcess`) to preview exact actions safely.',
    snippet: '[CmdletBinding(SupportsShouldProcess)]\nparam([string]$Path)',
    gotcha: 'Add `-Confirm` to prompt interactively before each destructive target.',
    choices: [
      'Append `-WhatIf` to preview changes without executing them',
      'Prefix the command with `dryrun`',
      'Append `--simulate`',
      'Pipe into `Out-Null`',
    ],
    correctIndex: 0,
  },
  {
    id: 'ps-quotes',
    category: 'Syntax & Gotchas',
    prompt: 'What is the difference between `"Hello $user.Name"` and `"Hello $($user.Name)"` inside double quotes?',
    code: '"Hello $($user.Name)"   # expands property!\n\'Hello $user\'          # literal text',
    answer: 'Bare `$user.Name` expands `$user` and appends literal `.Name`! Wrap property/expression access in subexpression `$($user.Name)`.',
    snippet: '"Free RAM: $([math]::Round($freeGB, 2)) GB"',
    gotcha: 'Single quotes `\'...\'` never expand variables at all; double quotes `"..."` expand `$var` and `$(expr)`.',
    choices: [
      '`$($user.Name)` evaluates the property; `$user.Name` prints `$user` plus literal `.Name`',
      'Both evaluate identically',
      'Single quotes evaluate properties while double quotes do not',
      '`$(...)` runs the expression in a separate child process',
    ],
    correctIndex: 0,
  },
  {
    id: 'ps-ad-users',
    category: 'Active Directory',
    prompt: 'Which cmdlet finds locked-out or expired accounts across Active Directory without writing raw LDAP filters?',
    code: 'Search-ADAccount -LockedOut | Select-Object Name, SamAccountName',
    answer: '`Search-ADAccount` with switches like `-LockedOut`, `-AccountDisabled`, `-PasswordExpired`, or `-AccountInactive -TimeSpan 90.00:00:00`.',
    snippet: 'Search-ADAccount -LockedOut | Unlock-ADAccount -WhatIf',
    gotcha: 'Remember `Get-ADUser` returns a default subset of properties; pass `-Properties Mail,LastLogonDate` for extra attributes.',
    choices: [
      'Search-ADAccount -LockedOut',
      'Find-ADLockout -All',
      'Get-LocalUser -Locked',
      'Test-ADAccount -Status Locked',
    ],
    correctIndex: 0,
  },
  {
    id: 'ps-tnc',
    category: 'Networking',
    prompt: 'Which built-in cmdlet tests TCP port reachability (like port 443 or 5985) and returns an object with `TcpTestSucceeded`?',
    code: 'Test-NetConnection -ComputerName db01.corp.local -Port 1433',
    answer: '`Test-NetConnection` (alias `tnc`) — checks DNS, ping, route, and exact TCP handshake (`-InformationLevel Quiet` returns pure boolean).',
    snippet: 'Test-NetConnection -ComputerName api.github.com -Port 443 -InformationLevel Quiet',
    gotcha: 'Use `Resolve-DnsName` as the object-oriented replacement for `nslookup`.',
    choices: [
      'Test-NetConnection -ComputerName <host> -Port <port>',
      'Ping-TcpPort <host> <port>',
      'Get-NetSocket -Test <port>',
      'Invoke-PortCheck <host>:<port>',
    ],
    correctIndex: 0,
  },
  {
    id: 'ps-irm-vs-iwr',
    category: 'Networking',
    prompt: 'What is the practical difference between `Invoke-RestMethod` (`irm`) and `Invoke-WebRequest` (`iwr`)?',
    code: '$data = Invoke-RestMethod -Uri "https://api.github.com/repos/PowerShell/PowerShell"',
    answer: '`Invoke-RestMethod` automatically parses JSON/XML responses straight into PowerShell objects; `Invoke-WebRequest` returns the full HTTP response object (status code, headers, raw content).',
    snippet: '$resp = Invoke-WebRequest -Uri $url -Method Head\n$resp.StatusCode',
    gotcha: 'Use `irm` for REST APIs and `iwr` when you need HTTP headers, status codes, or `-OutFile` downloads.',
    choices: [
      '`irm` auto-deserializes JSON/XML into objects; `iwr` returns full HTTP status, headers & raw body',
      '`iwr` only works on HTTP; `irm` requires HTTPS',
      '`irm` cannot send POST bodies',
      'They are aliases for the exact same behavior',
    ],
    correctIndex: 0,
  },
  {
    id: 'ps-remoting',
    category: 'Networking',
    prompt: 'How do you run a scriptblock in parallel across multiple remote servers using WinRM/SSH PowerShell Remoting?',
    code: 'Invoke-Command -ComputerName web01,web02,web03 -ScriptBlock { Get-Service w3svc }',
    answer: '`Invoke-Command -ComputerName srv1,srv2 -ScriptBlock { ... }` fans out concurrently (default throttle 32) and tags each returned object with `PSComputerName`.',
    snippet: '$svc = "Spooler"\nInvoke-Command -ComputerName srv01 -ScriptBlock { Get-Service $using:svc }',
    gotcha: 'Reference local variables inside remote scriptblocks with the `$using:varName` scope modifier!',
    choices: [
      'Invoke-Command -ComputerName srv1,srv2 -ScriptBlock { ... }',
      'Start-RemotePipe srv1,srv2 { ... }',
      'Enter-PSSession -Parallel srv1,srv2',
      'Send-Command -Hosts srv1,srv2',
    ],
    correctIndex: 0,
  },
  {
    id: 'ps-json-depth',
    category: 'Files & Data',
    prompt: 'Why does `ConvertTo-Json $nestedObj` sometimes truncate deep properties into type strings like `"System.Object[]"`?',
    code: '$nestedObj | ConvertTo-Json -Depth 10',
    answer: '`ConvertTo-Json` defaults to **`-Depth 2`**! Anything deeper than 2 levels gets `.ToString()`-ed unless you pass `-Depth 10` (or higher).',
    snippet: '$obj | ConvertTo-Json -Depth 10 | Set-Content -Path ./config.json -Encoding utf8',
    gotcha: 'Always pass explicit `-Depth` when serializing API payloads or nested configs!',
    choices: [
      'Default `-Depth` is only `2`; specify `-Depth 10` for nested objects',
      'PowerShell cannot serialize arrays inside JSON',
      'JSON keys must be uppercase in PowerShell',
      'You must pass `-Recurse` to `ConvertTo-Json`',
    ],
    correctIndex: 0,
  },
  {
    id: 'ps-csv-notype',
    category: 'Files & Data',
    prompt: 'How do you export pipeline objects to CSV cleanly (and avoid the legacy `#TYPE` header row in Windows PowerShell 5.1)?',
    code: 'Get-Process | Select-Object Name, Id, CPU | Export-Csv ./procs.csv -NoTypeInformation',
    answer: 'Pipe `Select-Object` into `Export-Csv -Path file.csv -NoTypeInformation` (`-NoTypeInformation` is default in PS 7+, required in 5.1).',
    snippet: '$rows = Import-Csv ./users.csv',
    gotcha: 'Always use `Select-Object` before `Export-Csv` to choose clean flat columns.',
    choices: [
      'Export-Csv ./procs.csv -NoTypeInformation',
      'Out-Csv ./procs.csv -Clean',
      'Format-Table | Export-Csv ./procs.csv',
      'Write-Csv ./procs.csv -Raw',
    ],
    correctIndex: 0,
  },
  {
    id: 'ps-select-string',
    category: 'Files & Data',
    prompt: 'What is the idiomatic PowerShell equivalent of `grep -rn "ERROR" ./logs`?',
    code: 'Get-ChildItem ./logs -Recurse -File | Select-String -Pattern "ERROR" -Context 1,2',
    answer: '`Select-String` (alias `sls`) — searches files or pipeline strings with regex and returns rich `MatchInfo` objects (`Path`, `LineNumber`, `Line`, `Matches`).',
    snippet: 'Select-String -Path ./logs/*.log -Pattern "ERROR|FATAL" | Select-Object Filename, LineNumber, Line',
    gotcha: 'Pass `-SimpleMatch` for literal non-regex matching (like `grep -F`).',
    choices: [
      'Select-String -Pattern "ERROR"',
      'Find-Text -Regex "ERROR"',
      'Where-Line "ERROR"',
      'Search-Content "ERROR"',
    ],
    correctIndex: 0,
  },
  {
    id: 'ps-get-help',
    category: 'Safety & Ops',
    prompt: 'How do you discover all cmdlets related to DNS or Services offline right in the shell?',
    code: 'Get-Command *Service*\nGet-Help Get-Service -Examples',
    answer: '`Get-Command *Noun*` discovers commands by wildcard; `Get-Help <Cmdlet> -Examples` shows real runnable examples.',
    snippet: 'Get-Command -Verb Get -Noun *Net*\nGet-Help Invoke-Command -Full',
    gotcha: 'The 3 discovery pillars of PowerShell: `Get-Command`, `Get-Help`, `Get-Member`.',
    choices: [
      '`Get-Command *Service*` and `Get-Help <cmdlet> -Examples`',
      '`man --search service` only',
      '`Find-Cmdlet` from the registry',
      '`Show-Syntax *Service*`',
    ],
    correctIndex: 0,
  },
  {
    id: 'ps-pscustomobject',
    category: 'Scripting',
    prompt: 'What is the fastest, cleanest way to emit structured objects from a PowerShell function or loop?',
    code: '[PSCustomObject]@{\n  Host   = $env:COMPUTERNAME\n  Uptime = (Get-Date) - $boot\n  Status = "Healthy"\n}',
    answer: 'Cast an ordered hashtable literal with `[PSCustomObject]@{ ... }` — preserves key order and pipes directly into `Export-Csv`, `ConvertTo-Json`, and `Format-Table`.',
    snippet: '$report = foreach ($s in $servers) { [PSCustomObject]@{ Server = $s; Up = (Test-Connection $s -Quiet -Count 1) } }',
    gotcha: 'Collecting results by assigning `$list = foreach (...) { ... }` is O(N) — FAR faster than `$list += $item` (which copies the array every loop!).',
    choices: [
      '`[PSCustomObject]@{ Key = Value }`',
      '`New-Object -TypeName String`',
      'Concatenating comma-separated strings with `Write-Host`',
      'Building an XML DOM manually',
    ],
    correctIndex: 0,
  },
  {
    id: 'ps-write-host-vs-output',
    category: 'Scripting',
    prompt: 'Why should reusable functions avoid `Write-Host` for returning data?',
    answer: '`Write-Host` prints directly to the console information stream and emits NOTHING into the pipeline (`$res = My-Func` becomes `$null`). Use `Write-Output` (or bare expression output).',
    snippet: 'function Get-Double([int]$n) { $n * 2 }  # emits to pipeline cleanly',
    gotcha: 'Use `Write-Verbose` (with `[CmdletBinding()]`) for optional diagnostic logging instead of `Write-Host`.',
    choices: [
      '`Write-Host` bypasses the pipeline so callers cannot capture or pipe its data',
      '`Write-Host` is removed in PowerShell 7',
      '`Write-Host` requires administrator elevation',
      '`Write-Host` only accepts integers',
    ],
    correctIndex: 0,
  },
  {
    id: 'ps-get-winevent',
    category: 'Safety & Ops',
    prompt: 'Why should you use `Get-WinEvent -FilterHashtable` instead of legacy `Get-EventLog`?',
    code: 'Get-WinEvent -FilterHashtable @{ LogName="System"; Level=2; StartTime=(Get-Date).AddHours(-24) } -MaxEvents 20',
    answer: '`Get-WinEvent` works across modern Windows & PS 7+, queries ALL Operational/Analytic logs, and filters at the event log engine level (10x–100x faster).',
    snippet: '# Level 1=Critical, 2=Error, 3=Warning, 4=Info',
    gotcha: '`Get-EventLog` was removed in PowerShell 7 and cannot read `Microsoft-Windows-*` logs.',
    choices: [
      'Works in PS 7+, reads modern Operational logs, and filters fast server-side',
      '`Get-EventLog` deletes logs after reading',
      '`Get-WinEvent` outputs plain CSV automatically',
      '`Get-WinEvent` does not require any parameters',
    ],
    correctIndex: 0,
  },
  {
    id: 'ps-gc-raw',
    category: 'Files & Data',
    prompt: 'What does `-Raw` change in `Get-Content ./app.json -Raw`?',
    code: '$cfg = Get-Content ./app.json -Raw | ConvertFrom-Json',
    answer: 'Reads the entire file as a **single string** (preserving newlines) instead of an array of individual lines — faster and required for multi-line regex/JSON parsing.',
    snippet: 'Get-Content ./app.log -Tail 30 -Wait  # live equivalent of tail -f',
    gotcha: 'Bonus: `Get-Content file.log -Tail 20 -Wait` streams appended log lines just like Linux `tail -f`!',
    choices: [
      'Returns one whole string instead of a line-by-line string array',
      'Reads raw binary bytes instead of UTF-8',
      'Skips comment lines automatically',
      'Locks the file for exclusive write access',
    ],
    correctIndex: 0,
  },
  {
    id: 'ps-measure-group',
    category: 'Pipelines',
    prompt: 'Which cmdlet calculates Count, Sum, Average, Min, and Max on a numeric property in one pipeline step?',
    code: 'Get-ChildItem -File | Measure-Object -Property Length -Sum -Average -Maximum',
    answer: '`Measure-Object` — and pair it with `Group-Object Extension -NoElement` to get instant frequency tables!',
    snippet: 'Get-ChildItem -File -Recurse | Group-Object Extension -NoElement | Sort-Object Count -Descending',
    gotcha: '`-NoElement` on `Group-Object` drops individual object arrays to save memory when you only need counts.',
    choices: [
      'Measure-Object -Property Length -Sum -Average',
      'Calc-Object -Stats Length',
      'Sum-Pipeline Length',
      'Format-Stats Length',
    ],
    correctIndex: 0,
  },
  {
    id: 'ps-exec-policy',
    category: 'Safety & Ops',
    prompt: 'How do you safely allow local unsigned scripts while requiring signatures for internet-downloaded scripts for the current user?',
    code: 'Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser',
    answer: '`Set-ExecutionPolicy RemoteSigned -Scope CurrentUser` — no admin elevation required and protects against downloaded untrusted `.ps1` files.',
    snippet: 'Get-ExecutionPolicy -List  # inspect all scopes',
    gotcha: 'ExecutionPolicy is a safety seatbelt against accidental clicks, not a hard security boundary.',
    choices: [
      'Set-ExecutionPolicy RemoteSigned -Scope CurrentUser',
      'Set-ExecutionPolicy Bypass -Scope MachinePolicy',
      'Enable-PSExec -LocalOnly',
      'chmod +x *.ps1',
    ],
    correctIndex: 0,
  },
  {
    id: 'ps-null-coalesce',
    category: 'Scripting',
    prompt: 'In PowerShell 7+, what does `$port = $env:APP_PORT ?? 8080` do?',
    code: '$port = $env:APP_PORT ?? 8080\n$cfg.Timeout ??= 30',
    answer: 'Null-coalescing operator `??` evaluates to `8080` if `$env:APP_PORT` is `$null`; `??=` assigns only when null.',
    snippet: '$name = $user?.Profile?.DisplayName ?? "Anonymous"',
    gotcha: 'Note: `??` only falls back on `$null` (not empty string `""` or `0`).',
    choices: [
      'Returns `8080` when `$env:APP_PORT` is `$null`',
      'Throws an error if `$env:APP_PORT` is null',
      'Checks whether `$env:APP_PORT` is divisible by 8080',
      'Starts a background job on port 8080',
    ],
    correctIndex: 0,
  },
];

export const PS_CHEAT_SHEET = [
  // Pipelines & Filtering
  {
    id: 'pscs-where-sort',
    category: 'Pipelines',
    title: 'Filter, Sort & Pick Top N Objects',
    cmd: 'Get-Process | Where-Object CPU -gt 10 | Sort-Object CPU -Descending | Select-Object -First 10 Name, Id, CPU',
    description: 'Core object-pipeline triage without regex-parsing text columns.',
    tags: ['pipeline', 'where-object', 'sort', 'select'],
  },
  {
    id: 'pscs-calc-prop',
    category: 'Pipelines',
    title: 'Calculated Property in `Select-Object`',
    cmd: "Get-Process | Select-Object Name, @{Name='MemMB'; Expression={[math]::Round($_.WorkingSet64 / 1MB, 1)}}",
    description: 'Compute derived columns inline cleanly for tables or CSV exports.',
    tags: ['select-object', 'calculated', 'memory'],
  },
  {
    id: 'pscs-group-measure',
    category: 'Pipelines',
    title: 'Group & Sum Disk Size by File Extension',
    cmd: 'Get-ChildItem -File -Recurse | Group-Object Extension -NoElement | Sort-Object Count -Descending | Select-Object -First 10',
    description: 'Instant file-type histogram across any directory tree.',
    tags: ['group-object', 'measure', 'files', 'count'],
  },
  {
    id: 'pscs-foreach-par',
    category: 'Pipelines',
    title: 'Parallel Pipeline Execution (PowerShell 7+)',
    cmd: '$hosts | ForEach-Object -ThrottleLimit 8 -Parallel { Test-Connection $_ -Count 1 -Quiet }',
    description: 'Run independent I/O checks concurrently across threads.',
    tags: ['foreach-object', 'parallel', 'ps7'],
  },
  // Active Directory & Identity
  {
    id: 'pscs-ad-user',
    category: 'Active Directory',
    title: 'Query Enabled AD Users with Extra Properties',
    cmd: 'Get-ADUser -Filter "Enabled -eq $true" -Properties Mail, LastLogonDate, Department | Select-Object Name, SamAccountName, Department, LastLogonDate',
    description: 'Server-side `-Filter` plus explicit extra attributes.',
    tags: ['ad', 'get-aduser', 'identity'],
  },
  {
    id: 'pscs-ad-locked',
    category: 'Active Directory',
    title: 'Find & Unlock Locked-Out AD Accounts',
    cmd: 'Search-ADAccount -LockedOut | Select-Object Name, SamAccountName, LockedOut\n# Unlock: Search-ADAccount -LockedOut | Unlock-ADAccount -WhatIf',
    description: 'Fast helpdesk unlock audit with `-WhatIf` safety.',
    tags: ['ad', 'lockedout', 'unlock'],
  },
  {
    id: 'pscs-ad-group',
    category: 'Active Directory',
    title: 'Recursive AD Group Membership Audit',
    cmd: 'Get-ADGroupMember -Identity "Domain Admins" -Recursive | Select-Object Name, SamAccountName, ObjectClass',
    description: 'Expands nested security groups cleanly for privilege reviews.',
    tags: ['ad', 'groups', 'security', 'audit'],
  },
  {
    id: 'pscs-local-users',
    category: 'Active Directory',
    title: 'Inspect Local Administrators Group',
    cmd: 'Get-LocalGroupMember -Group "Administrators" | Select-Object Name, ObjectClass, PrincipalSource',
    description: 'Verify local privileged accounts on workstations and servers.',
    tags: ['localuser', 'admin', 'security'],
  },
  // Networking & Remoting
  {
    id: 'pscs-net-tnc',
    category: 'Networking',
    title: 'Test TCP Port & Resolve DNS Records',
    cmd: 'Test-NetConnection -ComputerName 10.0.0.10 -Port 443\nResolve-DnsName -Name example.com -Type TXT',
    description: 'Object-based replacements for `telnet` + `nslookup`.',
    tags: ['tnc', 'dns', 'port', 'network'],
  },
  {
    id: 'pscs-net-listen',
    category: 'Networking',
    title: 'List Listening TCP Ports with Process Name',
    cmd: "Get-NetTCPConnection -State Listen | Select-Object LocalAddress, LocalPort, OwningProcess, @{N='Proc';E={(Get-Process -Id $_.OwningProcess -EA SilentlyContinue).Name}} | Sort-Object LocalPort",
    description: 'PowerShell native equivalent of `ss -tulnp`.',
    tags: ['tcp', 'ports', 'listening', 'process'],
  },
  {
    id: 'pscs-net-irm',
    category: 'Networking',
    title: 'REST API GET / POST JSON with Bearer Token',
    cmd: '$hdr = @{ Authorization = "Bearer $token" }\n$res = Invoke-RestMethod -Uri $url -Method Post -Headers $hdr -ContentType "application/json" -Body ($payload | ConvertTo-Json -Depth 6)',
    description: 'Clean API automation returning native PowerShell objects.',
    tags: ['rest', 'api', 'json', 'http'],
  },
  {
    id: 'pscs-net-remoting',
    category: 'Networking',
    title: 'Run ScriptBlock Across Fleet via WinRM/SSH',
    cmd: 'Invoke-Command -ComputerName srv01,srv02 -ScriptBlock { Get-Service $using:svcName } | Select-Object PSComputerName, Name, Status',
    description: 'Fans out concurrently and automatically tags results by host.',
    tags: ['remoting', 'invoke-command', 'fleet'],
  },
  // Files, Logs & Data
  {
    id: 'pscs-file-find',
    category: 'Files & Data',
    title: 'Find Large Files Modified in Last 7 Days',
    cmd: 'Get-ChildItem C:\\Data -Recurse -File -ErrorAction SilentlyContinue | Where-Object { $_.Length -gt 50MB -and $_.LastWriteTime -gt (Get-Date).AddDays(-7) } | Sort-Object Length -Descending',
    description: 'Native size (`50MB`) and `DateTime` math with zero string parsing.',
    tags: ['gci', 'files', 'size', 'date'],
  },
  {
    id: 'pscs-file-tail',
    category: 'Files & Data',
    title: 'Live Tail Log File & Regex Search (`Select-String`)',
    cmd: 'Get-Content ./app.log -Tail 25 -Wait\nSelect-String -Path ./logs/*.log -Pattern "ERROR|Timeout" -Context 1,2',
    description: 'Native equivalents of `tail -f` and `grep -C`.',
    tags: ['tail', 'select-string', 'logs', 'grep'],
  },
  {
    id: 'pscs-file-csv-json',
    category: 'Files & Data',
    title: 'CSV / JSON Round-Trip Conversion',
    cmd: 'Import-Csv ./servers.csv | ConvertTo-Json -Depth 8 | Set-Content ./servers.json -Encoding utf8',
    description: 'One-liner ETL between CSV spreadsheets and structured JSON.',
    tags: ['csv', 'json', 'etl', 'convert'],
  },
  {
    id: 'pscs-file-hash',
    category: 'Files & Data',
    title: 'Verify SHA-256 File Integrity Hash',
    cmd: 'Get-FileHash -Path ./installer.exe -Algorithm SHA256 | Format-List',
    description: 'Built-in cryptographic checksum verifier with zero external tools.',
    tags: ['hash', 'sha256', 'security'],
  },
  // Services, Events & Scripting
  {
    id: 'pscs-sys-events',
    category: 'Ops & Scripting',
    title: 'Recent System Error Events (Last 24h)',
    cmd: 'Get-WinEvent -FilterHashtable @{ LogName="System"; Level=2; StartTime=(Get-Date).AddHours(-24) } -MaxEvents 25 | Select-Object TimeCreated, Id, ProviderName, Message',
    description: 'Fast provider-side event log filtering (Level 1=Crit, 2=Err, 3=Warn).',
    tags: ['eventlog', 'winevent', 'errors', 'ops'],
  },
  {
    id: 'pscs-sys-service',
    category: 'Ops & Scripting',
    title: 'Find Stopped Auto-Start Services',
    cmd: 'Get-Service | Where-Object { $_.StartType -eq "Automatic" -and $_.Status -ne "Running" } | Select-Object Name, DisplayName, Status',
    description: 'High-signal incident check for crashed automatic Windows services.',
    tags: ['service', 'auto', 'health'],
  },
  {
    id: 'pscs-script-adv',
    category: 'Ops & Scripting',
    title: 'Production Advanced Function Skeleton',
    cmd: 'function Invoke-Audit {\n  [CmdletBinding(SupportsShouldProcess)]\n  param([Parameter(Mandatory)][string]$Target)\n  try { Write-Verbose "Auditing $Target" }\n  catch { Write-Error $_ }\n}',
    description: 'Adds `-Verbose`, `-Debug`, `-WhatIf`, and strict parameter validation automatically.',
    tags: ['cmdletbinding', 'function', 'try-catch', 'param'],
  },
  {
    id: 'pscs-script-splat',
    category: 'Ops & Scripting',
    title: 'Clean Parameter Splatting + `PSCustomObject`',
    cmd: '$opts = @{ Path = "./out"; Filter = "*.json"; Recurse = $true }\n$files = Get-ChildItem @opts\n[PSCustomObject]@{ Count = $files.Count; TotalKB = [math]::Round(($files | Measure-Object Length -Sum).Sum / 1KB, 1) }',
    description: 'Readable multi-param calls paired with clean structured object output.',
    tags: ['splatting', 'pscustomobject', 'clean-code'],
  },
  {
    id: 'pscs-script-discover',
    category: 'Ops & Scripting',
    title: 'Offline Command, Member & Help Discovery',
    cmd: 'Get-Command *NetAdapter*\nGet-Help Test-NetConnection -Examples\nGet-Date | Get-Member',
    description: 'The three golden discovery cmdlets for self-sufficient PowerShell work.',
    tags: ['get-help', 'get-command', 'get-member'],
  },
  {
    id: 'pscs-script-cim',
    category: 'Ops & Scripting',
    title: 'Query Disk Free Space via Modern CIM',
    cmd: "Get-CimInstance Win32_LogicalDisk -Filter \"DriveType=3\" | Select-Object DeviceID, @{N='FreeGB';E={[math]::Round($_.FreeSpace/1GB,1)}}, @{N='SizeGB';E={[math]::Round($_.Size/1GB,1)}}",
    description: '`Get-CimInstance` replaces deprecated `Get-WmiObject` over WinRM.',
    tags: ['cim', 'wmi', 'disk', 'storage'],
  },
];
