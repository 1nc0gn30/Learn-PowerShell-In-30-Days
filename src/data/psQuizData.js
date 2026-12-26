// 30-Day PowerShell Practice Quiz Bank (aligned to Weeks 1-4 & Days 1-30)

export const PS_QUIZ_BANK = [
  {
    day: 1,
    id: 'ps-d1-q1',
    question: 'Which cmdlet reveals the properties and methods of any object coming down the PowerShell pipeline?',
    options: ['Get-Command', 'Get-Member', 'Format-List', 'Get-Alias'],
    correctIndex: 1,
    explanation: 'Get-Member (alias gm) inspects the .NET TypeName, properties, and methods of piped objects.',
  },
  {
    day: 2,
    id: 'ps-d2-q1',
    question: 'Why should Format-Table only appear at the very end of a PowerShell pipeline?',
    options: [
      'It slows down DNS resolution',
      'It converts rich domain objects into formatting instruction objects that break downstream filtering/export',
      'It deletes properties with null values',
      'It requires Administrator elevation',
    ],
    correctIndex: 1,
    explanation: 'Format-* cmdlets emit FormatEntryData objects; filter/sort/export raw objects first, then format last ("Filter left, format right").',
  },
  {
    day: 3,
    id: 'ps-d3-q1',
    question: 'Which syntax creates an ordered, export-friendly custom object in PowerShell 7?',
    options: ['[pscustomobject]@{ Name = "Web01"; Status = "Up" }', 'new Object(Name="Web01")', '@("Web01", "Up")', 'dict{Name: "Web01"}'],
    correctIndex: 0,
    explanation: '[pscustomobject]@{} preserves property order and works cleanly with Export-Csv, ConvertTo-Json, and Format-Table.',
  },
  {
    day: 4,
    id: 'ps-d4-q1',
    question: 'What attribute enables common parameters like -Verbose, -ErrorAction, and -WhatIf on your own function?',
    options: ['[EnableCommon()]', '[CmdletBinding()]', '[StrictMode()]', '[ValidateScript()]'],
    correctIndex: 1,
    explanation: 'Adding [CmdletBinding()] turns a function into an advanced function with built-in common parameters.',
  },
  {
    day: 5,
    id: 'ps-d5-q1',
    question: 'Which Where-Object filter correctly selects stopped services?',
    options: [
      'Where-Object { $_.Status == "Stopped" }',
      'Where-Object { $_.Status -eq "Stopped" }',
      'Where-Object { $this.Status = "Stopped" }',
      'Where-Object { Status != Running }',
    ],
    correctIndex: 1,
    explanation: 'PowerShell uses dash-prefixed comparison operators (-eq, -ne, -gt, -lt, -like) and $_ (or $PSItem) for the current pipeline object.',
  },
  {
    day: 6,
    id: 'ps-d6-q1',
    question: 'How do you make a non-terminating cmdlet error jump into a try/catch block?',
    options: [
      'Pass -ErrorAction Stop (or set $ErrorActionPreference = "Stop")',
      'Wrap the command in Write-Host',
      'Pipe the error to Out-Null',
      'Add a semicolon at the end',
    ],
    correctIndex: 0,
    explanation: 'catch only intercepts terminating errors; -ErrorAction Stop converts non-terminating errors into catchable terminating exceptions.',
  },
  {
    day: 7,
    id: 'ps-d7-q1',
    question: 'When exporting objects to CSV with Export-Csv, which switch prevents the extra #TYPE header line in Windows PowerShell?',
    options: ['-Raw', '-NoTypeInformation', '-Flat', '-PlainText'],
    correctIndex: 1,
    explanation: '-NoTypeInformation keeps CSV files clean and portable across Excel, Python, and PowerShell versions.',
  },
  {
    day: 8,
    id: 'ps-d8-q1',
    question: 'What is the cleanest way to pass a hashtable of parameters to a cmdlet ("splatting")?',
    options: ['Get-ChildItem $params', 'Get-ChildItem @params', 'Get-ChildItem &params', 'Get-ChildItem %params'],
    correctIndex: 1,
    explanation: 'Using @params instead of $params unpacks each key/value pair in the hashtable as named parameters.',
  },
  {
    day: 9,
    id: 'ps-d9-q1',
    question: 'Which cmdlet tests TCP port reachability (such as SQL 1433 or WinRM 5985) and returns a structured object?',
    options: ['ping -p', 'Test-NetConnection -ComputerName host -Port 1433', 'Get-NetPort', 'Trace-Socket'],
    correctIndex: 1,
    explanation: 'Test-NetConnection (alias tnc) checks ICMP + TCP port connectivity and exposes TcpTestSucceeded as a boolean property.',
  },
  {
    day: 10,
    id: 'ps-d10-q1',
    question: 'Which cmdlet calls a REST JSON endpoint and automatically parses the response into PowerShell objects?',
    options: ['Invoke-RestMethod', 'Get-WebText', 'Read-HttpJson', 'Fetch-Api'],
    correctIndex: 0,
    explanation: 'Invoke-RestMethod (irm) parses JSON/XML responses directly into PSCustomObjects, while Invoke-WebRequest returns full HTTP status + headers.',
  },
  {
    day: 11,
    id: 'ps-d11-q1',
    question: 'Which pipeline calculates total and average WorkingSetMB across all processes?',
    options: [
      'Get-Process | Measure-Object WorkingSetMB -Sum -Average',
      'Get-Process | Count-Object WorkingSetMB',
      'Get-Process | Format-Table -Sum',
      'Get-Process | Select-Object -Math WorkingSetMB',
    ],
    correctIndex: 0,
    explanation: 'Measure-Object computes Count, Sum, Average, Minimum, and Maximum directly from numeric object properties.',
  },
  {
    day: 12,
    id: 'ps-d12-q1',
    question: 'In a PowerShell module (.psm1), what file declares version, author, dependencies, and exported functions?',
    options: ['package.json', 'Module manifest (.psd1)', 'profile.ps1', 'manifest.xml'],
    correctIndex: 1,
    explanation: 'A .psd1 module manifest (created with New-ModuleManifest) defines metadata and FunctionsToExport.',
  },
  {
    day: 14,
    id: 'ps-d14-q1',
    question: 'What does Set-StrictMode -Version Latest catch at runtime?',
    options: [
      'Slow network connections',
      'References to uninitialized variables, nonexistent object properties, and invalid function call syntax',
      'Missing Git commits',
      'Unsigned Windows binaries',
    ],
    correctIndex: 1,
    explanation: 'Set-StrictMode -Version Latest prevents silent typos in variable or property names from evaluating quietly to $null.',
  },
  {
    day: 16,
    id: 'ps-d16-q1',
    question: 'Why should scripts avoid hardcoding plaintext passwords and instead use SecretManagement / PSCredential?',
    options: [
      'Plaintext strings cannot contain special characters',
      'Hardcoded secrets leak via Git history, logs, and process listings',
      'PowerShell blocks any string named $password',
      'PSCredential runs 10x faster',
    ],
    correctIndex: 1,
    explanation: 'Storing secrets in a vault via Microsoft.PowerShell.SecretManagement keeps credentials out of source control and logs.',
  },
  {
    day: 18,
    id: 'ps-d18-q1',
    question: 'Which cmdlet executes a script block concurrently across multiple remote servers over WinRM or SSH?',
    options: ['Invoke-Command -ComputerName $servers -ScriptBlock { ... }', 'Run-Remote', 'Start-SshLoop', 'Get-RemoteExec'],
    correctIndex: 0,
    explanation: 'Invoke-Command fans out execution in parallel across targets and tags each returned object with PSComputerName.',
  },
  {
    day: 22,
    id: 'ps-d22-q1',
    question: 'Which testing framework is the standard for writing automated unit & integration tests for PowerShell modules?',
    options: ['PyTest', 'Pester', 'JUnit', 'Mocha'],
    correctIndex: 1,
    explanation: 'Pester uses Describe / Context / It / Should blocks plus Mock to test PowerShell functions safely in CI.',
  },
  {
    day: 25,
    id: 'ps-d25-q1',
    question: 'What does PSScriptAnalyzer check during CI linting?',
    options: [
      'Static code quality, security anti-patterns, unused variables, and approved Verb-Noun naming',
      'CPU temperature',
      'Active Directory replication latency',
      'ZIP compression ratios',
    ],
    correctIndex: 0,
    explanation: 'Invoke-ScriptAnalyzer enforces PowerShell community best practices and flags risky constructs before release.',
  },
  {
    day: 28,
    id: 'ps-d28-q1',
    question: 'Which parameter attribute adds -WhatIf and -Confirm safety switches to state-changing functions?',
    options: ['[CmdletBinding(SupportsShouldProcess)]', '[SafeMode()]', '[ConfirmOnly()]', '[Transactional()]'],
    correctIndex: 0,
    explanation: 'SupportsShouldProcess paired with $PSCmdlet.ShouldProcess() lets operators dry-run destructive changes with -WhatIf.',
  },
];

export function getQuizForDay(dayNumber) {
  const num = Number(dayNumber) || 1;
  const exact = PS_QUIZ_BANK.filter((q) => q.day === num);
  if (exact.length >= 2) return exact;
  // Pair exact day question (if any) with nearest relevant questions so every day 1..30 has a 2-question check
  const sorted = [...PS_QUIZ_BANK].sort((a, b) => Math.abs(a.day - num) - Math.abs(b.day - num));
  return sorted.slice(0, 2);
}
