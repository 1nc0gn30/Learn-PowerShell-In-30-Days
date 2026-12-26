// 100% Offline PowerShell Cmdlet & Pipeline Simulator Engine

const FS_ITEMS = [
  { Mode: 'd-----', LastWriteTime: '2026-12-14 08:15', Length: 0, Name: 'Logs', Extension: '', Directory: 'C:\\Ops', IsDir: true },
  { Mode: 'd-----', LastWriteTime: '2026-12-14 09:02', Length: 0, Name: 'Scripts', Extension: '', Directory: 'C:\\Ops', IsDir: true },
  { Mode: 'd-----', LastWriteTime: '2026-12-13 17:40', Length: 0, Name: 'Backups', Extension: '', Directory: 'C:\\Ops', IsDir: true },
  { Mode: '-a----', LastWriteTime: '2026-12-14 14:22', Length: 18432, Name: 'Deploy-WebApp.ps1', Extension: '.ps1', Directory: 'C:\\Ops\\Scripts', IsDir: false },
  { Mode: '-a----', LastWriteTime: '2026-12-14 12:05', Length: 6420, Name: 'Audit-Services.ps1', Extension: '.ps1', Directory: 'C:\\Ops\\Scripts', IsDir: false },
  { Mode: '-a----', LastWriteTime: '2026-12-14 11:30', Length: 9120, Name: 'Backup-Sql.ps1', Extension: '.ps1', Directory: 'C:\\Ops\\Scripts', IsDir: false },
  { Mode: '-a----', LastWriteTime: '2026-12-14 16:48', Length: 245760, Name: 'security-audit.log', Extension: '.log', Directory: 'C:\\Ops\\Logs', IsDir: false },
  { Mode: '-a----', LastWriteTime: '2026-12-14 16:50', Length: 1048576, Name: 'iis-access.log', Extension: '.log', Directory: 'C:\\Ops\\Logs', IsDir: false },
  { Mode: '-a----', LastWriteTime: '2026-12-12 22:10', Length: 4096, Name: 'servers.csv', Extension: '.csv', Directory: 'C:\\Ops', IsDir: false },
  { Mode: '-a----', LastWriteTime: '2026-12-14 07:00', Length: 2048, Name: 'appsettings.json', Extension: '.json', Directory: 'C:\\Ops', IsDir: false },
  { Mode: '-a----', LastWriteTime: '2026-12-10 04:00', Length: 5242880, Name: 'db-full-20261210.zip', Extension: '.zip', Directory: 'C:\\Ops\\Backups', IsDir: false },
];

const PROCESSES = [
  { Id: 412, ProcessName: 'pwsh', CPU: 14.8, WorkingSetMB: 96.4, Handles: 612, Company: 'Microsoft Corporation' },
  { Id: 884, ProcessName: 'svchost', CPU: 42.1, WorkingSetMB: 64.2, Handles: 1420, Company: 'Microsoft Corporation' },
  { Id: 1120, ProcessName: 'sqlservr', CPU: 318.6, WorkingSetMB: 1420.5, Handles: 2380, Company: 'Microsoft Corporation' },
  { Id: 1408, ProcessName: 'w3wp', CPU: 87.4, WorkingSetMB: 312.8, Handles: 1105, Company: 'Microsoft Corporation' },
  { Id: 1640, ProcessName: 'MsMpEng', CPU: 65.2, WorkingSetMB: 284.0, Handles: 980, Company: 'Microsoft Corporation' },
  { Id: 2012, ProcessName: 'dockerd', CPU: 129.3, WorkingSetMB: 410.6, Handles: 842, Company: 'Docker Inc.' },
  { Id: 2344, ProcessName: 'Code', CPU: 94.5, WorkingSetMB: 528.2, Handles: 1310, Company: 'Microsoft Corporation' },
  { Id: 2790, ProcessName: 'explorer', CPU: 28.9, WorkingSetMB: 142.7, Handles: 1850, Company: 'Microsoft Corporation' },
  { Id: 3110, ProcessName: 'spoolsv', CPU: 3.1, WorkingSetMB: 24.5, Handles: 318, Company: 'Microsoft Corporation' },
  { Id: 3488, ProcessName: 'ssh-agent', CPU: 1.4, WorkingSetMB: 12.1, Handles: 144, Company: 'OpenSSH' },
];

const SERVICES = [
  { Status: 'Running', Name: 'WinRM', DisplayName: 'Windows Remote Management (WS-Management)', StartType: 'Automatic' },
  { Status: 'Running', Name: 'W3SVC', DisplayName: 'World Wide Web Publishing Service', StartType: 'Automatic' },
  { Status: 'Running', Name: 'MSSQLSERVER', DisplayName: 'SQL Server (MSSQLSERVER)', StartType: 'Automatic' },
  { Status: 'Running', Name: 'EventLog', DisplayName: 'Windows Event Log', StartType: 'Automatic' },
  { Status: 'Running', Name: 'WinDefend', DisplayName: 'Microsoft Defender Antivirus Service', StartType: 'Automatic' },
  { Status: 'Running', Name: 'sshd', DisplayName: 'OpenSSH SSH Server', StartType: 'Automatic' },
  { Status: 'Running', Name: 'Dnscache', DisplayName: 'DNS Client', StartType: 'Automatic' },
  { Status: 'Stopped', Name: 'Spooler', DisplayName: 'Print Spooler', StartType: 'Disabled' },
  { Status: 'Stopped', Name: 'wuauserv', DisplayName: 'Windows Update', StartType: 'Manual' },
  { Status: 'Stopped', Name: 'BITS', DisplayName: 'Background Intelligent Transfer Service', StartType: 'Manual' },
  { Status: 'Running', Name: 'Dhcp', DisplayName: 'DHCP Client', StartType: 'Automatic' },
];

const NET_HOSTS = {
  'dc01.corp.local': { ip: '10.10.0.10', openPorts: [53, 88, 389, 445, 5985, 5986], rtt: 2 },
  'sql01.corp.local': { ip: '10.10.0.22', openPorts: [1433, 5985, 5986], rtt: 4 },
  'web01.corp.local': { ip: '10.10.0.35', openPorts: [80, 443, 22, 5985], rtt: 3 },
  '1.1.1.1': { ip: '1.1.1.1', openPorts: [53, 80, 443], rtt: 11 },
  'github.com': { ip: '140.82.113.4', openPorts: [22, 80, 443], rtt: 18 },
  localhost: { ip: '127.0.0.1', openPorts: [80, 443, 5985, 8080], rtt: 1 },
};

const HELP_TOPICS = {
  'get-childitem': {
    name: 'Get-ChildItem',
    aliases: 'gci, ls, dir',
    synopsis: 'Gets the files and folders in one or more specified locations.',
    syntax: 'Get-ChildItem [-Path <String>] [-Filter <String>] [-File] [-Directory]',
    examples: [
      'Get-ChildItem -File | Sort-Object Length -Descending',
      'Get-ChildItem -Filter *.ps1 | Select-Object Name, Length',
    ],
  },
  'get-process': {
    name: 'Get-Process',
    aliases: 'gps, ps',
    synopsis: 'Gets the processes running on the local computer.',
    syntax: 'Get-Process [[-Name] <String>]',
    examples: [
      'Get-Process | Sort-Object CPU -Descending | Select-Object -First 5',
      'Get-Process | Where-Object { $_.WorkingSetMB -gt 200 } | Format-Table Name, CPU, WorkingSetMB',
    ],
  },
  'get-service': {
    name: 'Get-Service',
    aliases: 'gsv',
    synopsis: 'Gets the services on the computer with Status and StartType.',
    syntax: 'Get-Service [[-Name] <String>] [-Status Running|Stopped]',
    examples: [
      "Get-Service | Where-Object { $_.Status -eq 'Stopped' }",
      'Get-Service | Sort-Object Status, Name | Format-Table -AutoSize',
    ],
  },
  'where-object': {
    name: 'Where-Object',
    aliases: 'where, ?',
    synopsis: 'Selects objects from a collection based on property values.',
    syntax: "Where-Object { $_.<Property> -eq|-ne|-gt|-lt|-like <Value> }",
    examples: [
      "Get-Service | Where-Object { $_.Status -eq 'Running' }",
      'Get-Process | Where-Object { $_.CPU -gt 50 }',
    ],
  },
  'select-object': {
    name: 'Select-Object',
    aliases: 'select',
    synopsis: 'Selects specific properties or slices the first/last N objects.',
    syntax: 'Select-Object [-Property <String[]>] [-First <Int>] [-Last <Int>]',
    examples: [
      'Get-Process | Sort-Object CPU -Descending | Select-Object ProcessName, CPU -First 3',
    ],
  },
  'sort-object': {
    name: 'Sort-Object',
    aliases: 'sort',
    synopsis: 'Sorts objects by one or more property values.',
    syntax: 'Sort-Object [-Property] <String> [-Descending]',
    examples: ['Get-ChildItem | Sort-Object Length -Descending'],
  },
  'format-table': {
    name: 'Format-Table',
    aliases: 'ft',
    synopsis: 'Formats pipeline output as an aligned text table.',
    syntax: 'Format-Table [[-Property] <String[]>] [-AutoSize]',
    examples: ['Get-Process | Format-Table ProcessName, Id, CPU -AutoSize'],
  },
  'test-netconnection': {
    name: 'Test-NetConnection',
    aliases: 'tnc',
    synopsis: 'Displays diagnostic information for a TCP or ICMP connection.',
    syntax: 'Test-NetConnection [-ComputerName] <String> [-Port <Int>]',
    examples: [
      'Test-NetConnection -ComputerName sql01.corp.local -Port 1433',
      'Test-NetConnection -ComputerName dc01.corp.local -Port 5985',
    ],
  },
  'measure-object': {
    name: 'Measure-Object',
    aliases: 'measure',
    synopsis: 'Calculates count, sum, average, min, and max of numeric properties.',
    syntax: 'Measure-Object [[-Property] <String>] [-Sum] [-Average] [-Maximum] [-Minimum]',
    examples: ['Get-Process | Measure-Object WorkingSetMB -Sum -Average'],
  },
  'get-help': {
    name: 'Get-Help',
    aliases: 'help, man',
    synopsis: 'Displays synopsis, syntax, and examples for PowerShell cmdlets.',
    syntax: 'Get-Help [[-Name] <String>]',
    examples: ['Get-Help Get-Service', 'Get-Help Test-NetConnection'],
  },
};

const ALIAS_MAP = {
  gci: 'get-childitem',
  ls: 'get-childitem',
  dir: 'get-childitem',
  gps: 'get-process',
  ps: 'get-process',
  gsv: 'get-service',
  where: 'where-object',
  '?': 'where-object',
  select: 'select-object',
  sort: 'sort-object',
  ft: 'format-table',
  fl: 'format-list',
  tnc: 'test-netconnection',
  help: 'get-help',
  man: 'get-help',
  gcm: 'get-command',
  gm: 'get-member',
  measure: 'measure-object',
  group: 'group-object',
  echo: 'write-output',
  cls: 'clear-host',
  clear: 'clear-host',
};

function splitPipeline(input) {
  const stages = [];
  let current = '';
  let quote = null;
  let braceDepth = 0;

  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (quote) {
      current += ch;
      if (ch === quote && input[i - 1] !== '`') quote = null;
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === '{') braceDepth += 1;
    if (ch === '}') braceDepth = Math.max(0, braceDepth - 1);
    if (ch === '|' && braceDepth === 0) {
      if (current.trim()) stages.push(current.trim());
      current = '';
      continue;
    }
    current += ch;
  }
  if (current.trim()) stages.push(current.trim());
  return stages;
}

function tokenizeStage(stage) {
  const tokens = [];
  let i = 0;
  while (i < stage.length) {
    while (i < stage.length && /\s/.test(stage[i])) i += 1;
    if (i >= stage.length) break;

    const ch = stage[i];
    if (ch === '{') {
      let depth = 0;
      const start = i;
      while (i < stage.length) {
        if (stage[i] === '{') depth += 1;
        else if (stage[i] === '}') {
          depth -= 1;
          if (depth === 0) {
            i += 1;
            break;
          }
        }
        i += 1;
      }
      tokens.push(stage.slice(start, i));
    } else if (ch === '"' || ch === "'") {
      const q = ch;
      i += 1;
      const start = i;
      while (i < stage.length && stage[i] !== q) i += 1;
      tokens.push(stage.slice(start, i));
      if (i < stage.length) i += 1;
    } else {
      const start = i;
      while (i < stage.length && !/\s/.test(stage[i])) i += 1;
      tokens.push(stage.slice(start, i));
    }
  }
  return tokens;
}

function wildcardToRegex(pattern) {
  const escaped = String(pattern)
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '.*')
    .replace(/\?/g, '.');
  return new RegExp(`^${escaped}$`, 'i');
}

function getPropCI(obj, propName) {
  if (!obj || typeof obj !== 'object') return undefined;
  const target = propName.toLowerCase();
  const aliasProp = target === 'name' && !('Name' in obj) && 'ProcessName' in obj ? 'processname' : target;
  for (const key of Object.keys(obj)) {
    if (key.toLowerCase() === aliasProp || key.toLowerCase() === target) {
      return obj[key];
    }
  }
  return undefined;
}

function resolveKeyCI(obj, propName) {
  if (!obj || typeof obj !== 'object') return propName;
  const target = propName.toLowerCase();
  for (const key of Object.keys(obj)) {
    if (key.toLowerCase() === target) return key;
  }
  if (target === 'name' && 'ProcessName' in obj) return 'ProcessName';
  return propName;
}

function parseParams(tokens) {
  const named = {};
  const positional = [];
  for (let i = 1; i < tokens.length; i += 1) {
    const tok = tokens[i];
    if (tok.startsWith('-') && tok.length > 1 && !/^-\d/.test(tok)) {
      const key = tok.slice(1).toLowerCase();
      const next = tokens[i + 1];
      if (next !== undefined && !(next.startsWith('-') && !/^-\d/.test(next))) {
        named[key] = next;
        i += 1;
      } else {
        named[key] = true;
      }
    } else {
      positional.push(tok);
    }
  }
  return { named, positional };
}

function evaluateComparison(leftVal, op, rawRight) {
  const rightStr = String(rawRight).replace(/^['"]|['"]$/g, '');
  const leftNum = Number(leftVal);
  const rightNum = Number(rightStr);
  const bothNum =
    leftVal !== '' &&
    rightStr !== '' &&
    !Number.isNaN(leftNum) &&
    !Number.isNaN(rightNum) &&
    typeof leftVal === 'number';

  switch (op.toLowerCase()) {
    case '-eq':
      return bothNum ? leftNum === rightNum : String(leftVal ?? '').toLowerCase() === rightStr.toLowerCase();
    case '-ne':
      return bothNum ? leftNum !== rightNum : String(leftVal ?? '').toLowerCase() !== rightStr.toLowerCase();
    case '-gt':
      return bothNum ? leftNum > rightNum : String(leftVal ?? '') > rightStr;
    case '-ge':
      return bothNum ? leftNum >= rightNum : String(leftVal ?? '') >= rightStr;
    case '-lt':
      return bothNum ? leftNum < rightNum : String(leftVal ?? '') < rightStr;
    case '-le':
      return bothNum ? leftNum <= rightNum : String(leftVal ?? '') <= rightStr;
    case '-like':
      return wildcardToRegex(rightStr).test(String(leftVal ?? ''));
    case '-notlike':
      return !wildcardToRegex(rightStr).test(String(leftVal ?? ''));
    case '-match':
      try {
        return new RegExp(rightStr, 'i').test(String(leftVal ?? ''));
      } catch {
        return false;
      }
    default:
      return false;
  }
}

export function formatAsTable(items, preferredCols = null) {
  if (!Array.isArray(items) || items.length === 0) return '(0 objects returned)';
  if (typeof items[0] !== 'object' || items[0] === null) {
    return items.map((x) => String(x)).join('\n');
  }

  const allCols = preferredCols
    ? preferredCols.map((c) => resolveKeyCI(items[0], c))
    : Object.keys(items[0]).filter((k) => k !== 'IsDir' && k !== '_type');

  const widths = allCols.map((col) => {
    const maxVal = items.reduce((m, row) => Math.max(m, String(row[col] ?? '').length), col.length);
    return Math.min(44, maxVal);
  });

  const pad = (val, w) => {
    const s = String(val ?? '');
    return s.length > w ? s.slice(0, Math.max(1, w - 1)) + '…' : s.padEnd(w, ' ');
  };

  const header = allCols.map((c, idx) => pad(c, widths[idx])).join('  ');
  const rule = widths.map((w) => '-'.repeat(w)).join('  ');
  const rows = items.map((row) => allCols.map((c, idx) => pad(row[c] ?? '', widths[idx])).join('  '));
  return [header, rule, ...rows].join('\n');
}

function formatAsList(items) {
  if (!Array.isArray(items) || items.length === 0) return '(0 objects returned)';
  return items
    .map((item) => {
      if (typeof item !== 'object' || item === null) return String(item);
      const keys = Object.keys(item).filter((k) => k !== 'IsDir' && k !== '_type');
      const maxK = keys.reduce((m, k) => Math.max(m, k.length), 0);
      return keys.map((k) => `${k.padEnd(maxK, ' ')} : ${item[k]}`).join('\n');
    })
    .join('\n\n');
}

export function executePowerShell(commandLine) {
  const raw = String(commandLine || '').trim();
  if (!raw) {
    return { ok: true, output: '', objectCount: 0, typeName: 'Empty' };
  }

  const startMs = performance.now();
  const stages = splitPipeline(raw);
  let data = null;
  let typeName = 'System.Object';
  let forcedFormat = null;
  let customTextOutput = null;

  for (let sIdx = 0; sIdx < stages.length; sIdx += 1) {
    const stageStr = stages[sIdx];
    const tokens = tokenizeStage(stageStr);
    if (tokens.length === 0) continue;

    const cmdRaw = tokens[0].toLowerCase();
    const cmd = ALIAS_MAP[cmdRaw] || cmdRaw;
    const { named, positional } = parseParams(tokens);

    if (cmd === 'clear-host') {
      return { ok: true, cleared: true, output: '', objectCount: 0, typeName: 'Clear', durationMs: 0 };
    }

    if (cmd === '$psversiontable') {
      data = [
        { Name: 'PSVersion', Value: '7.4.6' },
        { Name: 'PSEdition', Value: 'Core' },
        { Name: 'Platform', Value: 'Win32NT / Browser Sandbox' },
        { Name: 'OS', Value: 'PowerShell 30-Day Training Runtime' },
      ];
      typeName = 'System.Management.Automation.PSVersionHashTable';
      continue;
    }

    if (cmd === 'get-date') {
      const now = new Date();
      data = [{ DateTime: now.toLocaleString(), ISO8601: now.toISOString(), DayOfWeek: now.toLocaleDateString(undefined, { weekday: 'long' }) }];
      typeName = 'System.DateTime';
      continue;
    }

    if (cmd === 'write-output' || cmd === 'write-host') {
      const msg = positional.join(' ');
      data = [msg];
      typeName = 'System.String';
      continue;
    }

    if (cmd === 'get-childitem') {
      let rows = FS_ITEMS.map((item) => ({ ...item }));
      const pathArg = named.path || positional[0];
      if (pathArg && pathArg !== '.' && pathArg !== 'C:\\Ops') {
        const norm = String(pathArg).toLowerCase().replace(/\//g, '\\');
        rows = rows.filter(
          (r) => r.Directory.toLowerCase().includes(norm) || r.Name.toLowerCase().includes(norm)
        );
      }
      if (named.file) rows = rows.filter((r) => !r.IsDir);
      if (named.directory) rows = rows.filter((r) => r.IsDir);
      if (named.filter) {
        const rx = wildcardToRegex(named.filter);
        rows = rows.filter((r) => rx.test(r.Name));
      }
      data = rows.map(({ Mode, LastWriteTime, Length, Name, Directory }) => ({
        Mode,
        LastWriteTime,
        Length,
        Name,
        Directory,
      }));
      typeName = 'System.IO.FileInfo';
      continue;
    }

    if (cmd === 'get-process') {
      let rows = PROCESSES.map((p) => ({ ...p }));
      const nameArg = named.name || positional[0];
      if (nameArg) {
        const rx = wildcardToRegex(nameArg);
        rows = rows.filter((p) => rx.test(p.ProcessName));
      }
      data = rows;
      typeName = 'System.Diagnostics.Process';
      continue;
    }

    if (cmd === 'get-service') {
      let rows = SERVICES.map((s) => ({ ...s }));
      const nameArg = named.name || positional[0];
      if (nameArg) {
        const rx = wildcardToRegex(nameArg);
        rows = rows.filter((s) => rx.test(s.Name) || rx.test(s.DisplayName));
      }
      if (named.status) {
        rows = rows.filter((s) => s.Status.toLowerCase() === String(named.status).toLowerCase());
      }
      data = rows;
      typeName = 'System.ServiceProcess.ServiceController';
      continue;
    }

    if (cmd === 'test-netconnection') {
      const host = String(named.computername || positional[0] || 'dc01.corp.local');
      const port = Number(named.port || 443);
      const known = NET_HOSTS[host.toLowerCase()];
      const ip = known ? known.ip : `10.20.4.${Math.max(10, (host.length * 17) % 240)}`;
      const tcpOk = known ? known.openPorts.includes(port) : [80, 443, 5985].includes(port);
      const rtt = known ? known.rtt : 14;
      data = [
        {
          ComputerName: host,
          RemoteAddress: ip,
          RemotePort: port,
          InterfaceAlias: 'Ethernet0',
          SourceAddress: '10.10.0.105',
          PingSucceeded: true,
          PingReplyDetails: `${rtt} ms`,
          TcpTestSucceeded: tcpOk,
        },
      ];
      forcedFormat = 'list';
      typeName = 'TestNetConnectionResult';
      continue;
    }

    if (cmd === 'get-help') {
      const target = String(named.name || positional[0] || '').toLowerCase();
      const resolved = ALIAS_MAP[target] || target;
      if (!resolved) {
        customTextOutput = [
          'SUPPORTED SANDBOX CMDLETS (100% OFFLINE):',
          '  Data Sources : Get-ChildItem (ls), Get-Process (ps), Get-Service (gsv), Test-NetConnection (tnc), Get-Date, $PSVersionTable',
          '  Pipeline Ops : Where-Object (?), Select-Object (select), Sort-Object (sort), Measure-Object, Group-Object',
          '  Formatters   : Format-Table (ft), Format-List (fl), ConvertTo-Json, ConvertTo-Csv, Get-Member (gm)',
          '  Discovery    : Get-Help <Cmdlet>, Get-Command [-Verb Get]',
          '',
          'Try: Get-Help Get-Process   or   Get-Process | Sort-Object CPU -Descending | Select-Object -First 4',
        ].join('\n');
        data = [];
        continue;
      }
      const topic = HELP_TOPICS[resolved];
      if (!topic) {
        return {
          ok: false,
          output: `Get-Help: No help topic found for '${target}'. Run 'Get-Help' to list supported sandbox cmdlets.`,
          objectCount: 0,
          typeName: 'Error',
        };
      }
      customTextOutput = [
        `NAME\n    ${topic.name}  (Aliases: ${topic.aliases})`,
        `SYNOPSIS\n    ${topic.synopsis}`,
        `SYNTAX\n    ${topic.syntax}`,
        `EXAMPLES\n${topic.examples.map((e, idx) => `    Example ${idx + 1}:  ${e}`).join('\n')}`,
      ].join('\n\n');
      data = [];
      continue;
    }

    if (cmd === 'get-command') {
      let cmds = Object.values(HELP_TOPICS).map((t) => ({
        CommandType: 'Cmdlet',
        Name: t.name,
        Aliases: t.aliases,
        Source: 'PowerShell30.Sandbox',
      }));
      if (named.verb) {
        cmds = cmds.filter((c) => c.Name.toLowerCase().startsWith(`${String(named.verb).toLowerCase()}-`));
      }
      if (named.noun) {
        cmds = cmds.filter((c) => c.Name.toLowerCase().endsWith(`-${String(named.noun).toLowerCase()}`));
      }
      if (positional[0]) {
        const rx = wildcardToRegex(positional[0]);
        cmds = cmds.filter((c) => rx.test(c.Name));
      }
      data = cmds;
      typeName = 'System.Management.Automation.CmdletInfo';
      continue;
    }

    if (cmd === 'where-object') {
      if (!Array.isArray(data)) {
        return { ok: false, output: 'Where-Object expects piped objects from an upstream cmdlet (e.g., Get-Service | Where-Object ...).', objectCount: 0, typeName: 'Error' };
      }
      const scriptBlock = positional.find((t) => t.startsWith('{') && t.endsWith('}'));
      let prop = '';
      let op = '';
      let value = '';

      if (scriptBlock) {
        const inner = scriptBlock.slice(1, -1).trim();
        const m = inner.match(/\$_\.([a-zA-Z0-9_]+)\s+(-[a-zA-Z]+)\s+(.+)$/);
        if (!m) {
          return {
            ok: false,
            output: `Where-Object: Could not parse filter block '${scriptBlock}'. Example: { $_.Status -eq 'Running' } or { $_.CPU -gt 50 }.`,
            objectCount: 0,
            typeName: 'Error',
          };
        }
        [, prop, op, value] = m;
      } else {
        // Simplified Where-Object syntax: Where-Object Status -eq Running
        const propName = named.property || positional[0];
        const opKey = Object.keys(named).find((k) =>
          ['eq', 'ne', 'gt', 'ge', 'lt', 'le', 'like', 'notlike', 'match'].includes(k)
        );
        if (!propName || !opKey) {
          return {
            ok: false,
            output: "Where-Object: Provide a filter block like { $_.Status -eq 'Running' } or simplified syntax like Where-Object Status -eq Running.",
            objectCount: 0,
            typeName: 'Error',
          };
        }
        prop = String(propName);
        op = `-${opKey}`;
        value = String(named[opKey]);
      }

      data = data.filter((row) => evaluateComparison(getPropCI(row, prop), op, value));
      continue;
    }

    if (cmd === 'sort-object') {
      if (!Array.isArray(data)) {
        return { ok: false, output: 'Sort-Object expects piped objects.', objectCount: 0, typeName: 'Error' };
      }
      const propRaw = String(named.property || positional[0] || '');
      const prop = propRaw.split(',')[0].trim();
      const desc = Boolean(named.descending || named.desc);
      if (prop) {
        data = [...data].sort((a, b) => {
          const av = getPropCI(a, prop);
          const bv = getPropCI(b, prop);
          let cmp = 0;
          if (typeof av === 'number' && typeof bv === 'number') cmp = av - bv;
          else cmp = String(av ?? '').localeCompare(String(bv ?? ''));
          return desc ? -cmp : cmp;
        });
      }
      continue;
    }

    if (cmd === 'select-object') {
      if (!Array.isArray(data)) {
        return { ok: false, output: 'Select-Object expects piped objects.', objectCount: 0, typeName: 'Error' };
      }
      let rows = [...data];
      if (named.first !== undefined) rows = rows.slice(0, Math.max(0, Number(named.first)));
      if (named.last !== undefined) rows = rows.slice(-Math.max(0, Number(named.last)));

      const propArg = named.property || positional.join(',');
      if (named.expandproperty) {
        const key = String(named.expandproperty);
        rows = rows.map((r) => getPropCI(r, key));
      } else if (propArg) {
        const cols = String(propArg)
          .split(',')
          .map((c) => c.trim())
          .filter(Boolean);
        if (cols.length > 0) {
          rows = rows.map((r) => {
            const out = {};
            cols.forEach((c) => {
              const actual = resolveKeyCI(r, c);
              out[actual] = getPropCI(r, c);
            });
            return out;
          });
        }
      }
      data = rows;
      continue;
    }

    if (cmd === 'measure-object') {
      if (!Array.isArray(data)) {
        return { ok: false, output: 'Measure-Object expects piped objects.', objectCount: 0, typeName: 'Error' };
      }
      const prop = String(named.property || positional[0] || '');
      const nums = prop
        ? data.map((r) => Number(getPropCI(r, prop))).filter((n) => !Number.isNaN(n))
        : [];
      const sum = nums.reduce((a, b) => a + b, 0);
      const avg = nums.length ? sum / nums.length : 0;
      const max = nums.length ? Math.max(...nums) : 0;
      const min = nums.length ? Math.min(...nums) : 0;
      data = [
        {
          Count: data.length,
          Property: prop || '(Objects)',
          Sum: prop ? Number(sum.toFixed(2)) : '',
          Average: prop ? Number(avg.toFixed(2)) : '',
          Maximum: prop ? Number(max.toFixed(2)) : '',
          Minimum: prop ? Number(min.toFixed(2)) : '',
        },
      ];
      typeName = 'Microsoft.PowerShell.Commands.GenericMeasureInfo';
      continue;
    }

    if (cmd === 'group-object') {
      if (!Array.isArray(data)) {
        return { ok: false, output: 'Group-Object expects piped objects.', objectCount: 0, typeName: 'Error' };
      }
      const prop = String(named.property || positional[0] || 'Status');
      const map = new Map();
      data.forEach((row) => {
        const k = String(getPropCI(row, prop) ?? '(None)');
        map.set(k, (map.get(k) || 0) + 1);
      });
      data = Array.from(map.entries()).map(([Name, Count]) => ({ Count, Name, Property: prop }));
      typeName = 'Microsoft.PowerShell.Commands.GroupInfo';
      continue;
    }

    if (cmd === 'format-table') {
      const propArg = named.property || positional.join(',');
      const cols = propArg
        ? String(propArg)
            .split(',')
            .map((c) => c.trim())
            .filter(Boolean)
        : null;
      forcedFormat = { type: 'table', cols };
      continue;
    }

    if (cmd === 'format-list') {
      forcedFormat = 'list';
      continue;
    }

    if (cmd === 'convertto-json') {
      customTextOutput = JSON.stringify(data ?? [], null, 2);
      continue;
    }

    if (cmd === 'convertto-csv') {
      if (!Array.isArray(data) || data.length === 0) {
        customTextOutput = '';
      } else {
        const cols = Object.keys(data[0]);
        const lines = [
          cols.map((c) => `"${c}"`).join(','),
          ...data.map((r) => cols.map((c) => `"${String(r[c] ?? '').replace(/"/g, '""')}"`).join(',')),
        ];
        customTextOutput = lines.join('\n');
      }
      continue;
    }

    if (cmd === 'get-member') {
      if (!Array.isArray(data) || data.length === 0) {
        return { ok: false, output: 'Get-Member requires an upstream object (e.g., Get-Process | Get-Member).', objectCount: 0, typeName: 'Error' };
      }
      const sample = data[0];
      const props = Object.keys(sample).map((k) => ({
        Name: k,
        MemberType: 'Property',
        Definition: `${typeof sample[k]} ${k} {get;}`,
      }));
      customTextOutput = `   TypeName: ${typeName}\n\n${formatAsTable(props)}`;
      continue;
    }

    return {
      ok: false,
      output: `The term '${tokens[0]}' is not recognized in the offline sandbox.\nRun 'Get-Help' or 'Get-Command' to see all supported cmdlets (Get-ChildItem, Get-Process, Get-Service, Where-Object, Select-Object, Sort-Object, Format-Table, Test-NetConnection, Measure-Object, ConvertTo-Json).`,
      objectCount: 0,
      typeName: 'Error',
    };
  }

  let output = '';
  if (customTextOutput !== null) {
    output = customTextOutput;
  } else if (forcedFormat === 'list') {
    output = formatAsList(data);
  } else if (forcedFormat && forcedFormat.type === 'table') {
    output = formatAsTable(data, forcedFormat.cols);
  } else {
    output = formatAsTable(data);
  }

  return {
    ok: true,
    output,
    objectCount: Array.isArray(data) ? data.length : 0,
    typeName,
    durationMs: Math.max(0.1, Number((performance.now() - startMs).toFixed(1))),
  };
}

export const SAMPLE_PIPELINES = [
  {
    label: 'Top 5 CPU Processes',
    cmd: 'Get-Process | Sort-Object CPU -Descending | Select-Object ProcessName, Id, CPU, WorkingSetMB -First 5 | Format-Table -AutoSize',
  },
  {
    label: 'Stopped Services',
    cmd: "Get-Service | Where-Object { $_.Status -eq 'Stopped' } | Sort-Object Name",
  },
  {
    label: 'PowerShell Scripts in C:\\Ops',
    cmd: 'Get-ChildItem -Filter *.ps1 | Sort-Object Length -Descending',
  },
  {
    label: 'Test SQL Port 1433',
    cmd: 'Test-NetConnection -ComputerName sql01.corp.local -Port 1433',
  },
  {
    label: 'Sum Process Memory',
    cmd: 'Get-Process | Measure-Object WorkingSetMB -Sum -Average -Maximum',
  },
  {
    label: 'Group Services by Status',
    cmd: 'Get-Service | Group-Object Status',
  },
  {
    label: 'Inspect Process Members',
    cmd: 'Get-Process | Get-Member',
  },
  {
    label: 'Export JSON Snapshot',
    cmd: "Get-Service | Where-Object { $_.Name -like '*Win*' } | Select-Object Name, Status, StartType | ConvertTo-Json",
  },
];

export function getPresetsForDay(dayNumber) {
  const presetsByMod = [
    'Get-Help Get-Process',
    'Get-Process | Sort-Object CPU -Descending | Select-Object ProcessName, CPU, WorkingSetMB -First 4',
    "Get-Service | Where-Object { $_.Status -eq 'Running' } | Select-Object Name, DisplayName -First 5",
    'Get-ChildItem -File | Sort-Object Length -Descending | Format-Table Name, Length, Directory',
    'Test-NetConnection -ComputerName dc01.corp.local -Port 5985',
    'Get-Process | Measure-Object WorkingSetMB -Sum -Average',
    'Get-Service | Group-Object Status | ConvertTo-Json',
  ];
  const primary = presetsByMod[(Math.max(1, Number(dayNumber) || 1) - 1) % presetsByMod.length];
  return [primary, ...SAMPLE_PIPELINES.slice(0, 3).map((s) => s.cmd)].filter(
    (v, i, arr) => arr.indexOf(v) === i
  );
}
