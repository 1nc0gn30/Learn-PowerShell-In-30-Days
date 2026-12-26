export const PIPELINE_SOURCES = {
  'Get-Process': {
    cmdlet: 'Get-Process',
    label: 'Get-Process',
    description: 'Running OS processes with CPU time, memory (MB), and handle counts.',
    defaultCols: ['ProcessName', 'Id', 'CPU', 'WorkingSetMB', 'Status'],
    fields: [
      { name: 'ProcessName', type: 'string' },
      { name: 'Id', type: 'number' },
      { name: 'CPU', type: 'number' },
      { name: 'WorkingSetMB', type: 'number' },
      { name: 'Handles', type: 'number' },
      { name: 'Status', type: 'string' },
    ],
    defaultFilter: { property: 'CPU', operator: '-gt', value: '15' },
    defaultSort: { property: 'WorkingSetMB', descending: true },
    rows: [
      { Id: 1042, ProcessName: 'pwsh', CPU: 18.4, WorkingSetMB: 142, Handles: 486, Status: 'Running' },
      { Id: 2318, ProcessName: 'node', CPU: 64.9, WorkingSetMB: 418, Handles: 912, Status: 'Running' },
      { Id: 884, ProcessName: 'postgres', CPU: 41.2, WorkingSetMB: 624, Handles: 730, Status: 'Running' },
      { Id: 4105, ProcessName: 'chrome', CPU: 112.6, WorkingSetMB: 1280, Handles: 2140, Status: 'Running' },
      { Id: 612, ProcessName: 'dockerd', CPU: 27.5, WorkingSetMB: 310, Handles: 645, Status: 'Running' },
      { Id: 492, ProcessName: 'sshd', CPU: 2.1, WorkingSetMB: 28, Handles: 132, Status: 'Idle' },
      { Id: 3820, ProcessName: 'python3', CPU: 53.7, WorkingSetMB: 295, Handles: 404, Status: 'Running' },
      { Id: 5190, ProcessName: 'Code', CPU: 88.3, WorkingSetMB: 910, Handles: 1650, Status: 'Running' },
    ],
  },
  'Get-Service': {
    cmdlet: 'Get-Service',
    label: 'Get-Service',
    description: 'System services with live Status, StartType, and stop capabilities.',
    defaultCols: ['Name', 'Status', 'StartType', 'DisplayName'],
    fields: [
      { name: 'Name', type: 'string' },
      { name: 'DisplayName', type: 'string' },
      { name: 'Status', type: 'string' },
      { name: 'StartType', type: 'string' },
      { name: 'CanStop', type: 'string' },
    ],
    defaultFilter: { property: 'Status', operator: '-eq', value: 'Running' },
    defaultSort: { property: 'Name', descending: false },
    rows: [
      { Name: 'WinRM', DisplayName: 'Windows Remote Management', Status: 'Running', StartType: 'Automatic', CanStop: 'True' },
      { Name: 'sshd', DisplayName: 'OpenSSH SSH Server', Status: 'Running', StartType: 'Automatic', CanStop: 'True' },
      { Name: 'Spooler', DisplayName: 'Print Spooler', Status: 'Stopped', StartType: 'Disabled', CanStop: 'False' },
      { Name: 'wuauserv', DisplayName: 'Windows Update', Status: 'Stopped', StartType: 'Manual', CanStop: 'False' },
      { Name: 'Docker', DisplayName: 'Docker Engine Service', Status: 'Running', StartType: 'Automatic', CanStop: 'True' },
      { Name: 'W32Time', DisplayName: 'Windows Time Sync', Status: 'Running', StartType: 'Automatic', CanStop: 'True' },
      { Name: 'MSSQLSERVER', DisplayName: 'SQL Server Database', Status: 'Stopped', StartType: 'Automatic', CanStop: 'False' },
      { Name: 'Dnscache', DisplayName: 'DNS Client Resolver', Status: 'Running', StartType: 'Automatic', CanStop: 'False' },
    ],
  },
  'Get-ChildItem': {
    cmdlet: 'Get-ChildItem -Path ./ops -File',
    label: 'Get-ChildItem',
    description: 'Files under ./ops with Extension, LengthKB, Mode, and modification age.',
    defaultCols: ['Name', 'Extension', 'LengthKB', 'LastWriteDaysAgo'],
    fields: [
      { name: 'Name', type: 'string' },
      { name: 'Extension', type: 'string' },
      { name: 'LengthKB', type: 'number' },
      { name: 'LastWriteDaysAgo', type: 'number' },
      { name: 'Mode', type: 'string' },
    ],
    defaultFilter: { property: 'Extension', operator: '-eq', value: '.log' },
    defaultSort: { property: 'LengthKB', descending: true },
    rows: [
      { Name: 'deploy.ps1', Extension: '.ps1', LengthKB: 18, LastWriteDaysAgo: 1, Mode: '-a---' },
      { Name: 'audit.log', Extension: '.log', LengthKB: 1420, LastWriteDaysAgo: 0, Mode: '-a---' },
      { Name: 'appsettings.json', Extension: '.json', LengthKB: 6, LastWriteDaysAgo: 4, Mode: '-a---' },
      { Name: 'backup-2026.zip', Extension: '.zip', LengthKB: 8450, LastWriteDaysAgo: 12, Mode: '-a---' },
      { Name: 'errors.log', Extension: '.log', LengthKB: 685, LastWriteDaysAgo: 2, Mode: '-a---' },
      { Name: 'health-report.csv', Extension: '.csv', LengthKB: 94, LastWriteDaysAgo: 1, Mode: '-a---' },
      { Name: 'access.log', Extension: '.log', LengthKB: 2310, LastWriteDaysAgo: 0, Mode: '-a---' },
      { Name: 'rotate-keys.ps1', Extension: '.ps1', LengthKB: 12, LastWriteDaysAgo: 9, Mode: '-a---' },
    ],
  },
  'Get-NetTCPConnection': {
    cmdlet: 'Get-NetTCPConnection',
    label: 'Get-NetTCPConnection',
    description: 'Active TCP sockets with LocalPort, RemoteAddress, State, and owning PID.',
    defaultCols: ['LocalPort', 'RemoteAddress', 'RemotePort', 'State', 'ProcessName'],
    fields: [
      { name: 'LocalPort', type: 'number' },
      { name: 'RemoteAddress', type: 'string' },
      { name: 'RemotePort', type: 'number' },
      { name: 'State', type: 'string' },
      { name: 'OwningProcess', type: 'number' },
      { name: 'ProcessName', type: 'string' },
    ],
    defaultFilter: { property: 'State', operator: '-eq', value: 'Established' },
    defaultSort: { property: 'LocalPort', descending: false },
    rows: [
      { LocalPort: 22, RemoteAddress: '0.0.0.0', RemotePort: 0, State: 'Listen', OwningProcess: 492, ProcessName: 'sshd' },
      { LocalPort: 443, RemoteAddress: '0.0.0.0', RemotePort: 0, State: 'Listen', OwningProcess: 2318, ProcessName: 'node' },
      { LocalPort: 5432, RemoteAddress: '127.0.0.1', RemotePort: 0, State: 'Listen', OwningProcess: 884, ProcessName: 'postgres' },
      { LocalPort: 52140, RemoteAddress: '10.0.4.18', RemotePort: 5432, State: 'Established', OwningProcess: 2318, ProcessName: 'node' },
      { LocalPort: 52188, RemoteAddress: '140.82.113.4', RemotePort: 443, State: 'Established', OwningProcess: 4105, ProcessName: 'chrome' },
      { LocalPort: 52201, RemoteAddress: '172.16.0.9', RemotePort: 22, State: 'Established', OwningProcess: 1042, ProcessName: 'pwsh' },
      { LocalPort: 8080, RemoteAddress: '0.0.0.0', RemotePort: 0, State: 'Listen', OwningProcess: 3820, ProcessName: 'python3' },
      { LocalPort: 52304, RemoteAddress: '198.51.100.7', RemotePort: 443, State: 'TimeWait', OwningProcess: 4105, ProcessName: 'chrome' },
    ],
  },
  'Get-EventLog': {
    cmdlet: 'Get-EventLog -LogName System -Newest 50',
    label: 'Get-EventLog',
    description: 'Windows System event entries with EntryType, Source, EventID, and age.',
    defaultCols: ['EventID', 'EntryType', 'Source', 'AgeHours', 'Message'],
    fields: [
      { name: 'EventID', type: 'number' },
      { name: 'EntryType', type: 'string' },
      { name: 'Source', type: 'string' },
      { name: 'AgeHours', type: 'number' },
      { name: 'Message', type: 'string' },
    ],
    defaultFilter: { property: 'EntryType', operator: '-eq', value: 'Error' },
    defaultSort: { property: 'AgeHours', descending: false },
    rows: [
      { EventID: 7031, EntryType: 'Error', Source: 'Service Control Manager', AgeHours: 1, Message: 'MSSQLSERVER terminated unexpectedly' },
      { EventID: 10016, EntryType: 'Warning', Source: 'DistributedCOM', AgeHours: 2, Message: 'Application-specific permission not granted' },
      { EventID: 7036, EntryType: 'Information', Source: 'Service Control Manager', AgeHours: 3, Message: 'WinRM service entered running state' },
      { EventID: 41, EntryType: 'Error', Source: 'Kernel-Power', AgeHours: 5, Message: 'System rebooted without cleanly shutting down' },
      { EventID: 1014, EntryType: 'Warning', Source: 'DNS Client Events', AgeHours: 6, Message: 'Name resolution timed out for registry.internal' },
      { EventID: 7000, EntryType: 'Error', Source: 'Service Control Manager', AgeHours: 8, Message: 'Failed to start BackupAgent due to logon failure' },
      { EventID: 1074, EntryType: 'Information', Source: 'User32', AgeHours: 14, Message: 'Planned restart initiated by administrator' },
      { EventID: 55, EntryType: 'Error', Source: 'NTFS', AgeHours: 22, Message: 'Transient metadata checksum retry on volume D:' },
    ],
  },
};

export const PIPELINE_OPERATORS = [
  { id: '-gt', label: '-gt (greater than)', numericPreferred: true },
  { id: '-ge', label: '-ge (greater or equal)', numericPreferred: true },
  { id: '-lt', label: '-lt (less than)', numericPreferred: true },
  { id: '-le', label: '-le (less or equal)', numericPreferred: true },
  { id: '-eq', label: '-eq (equals)', numericPreferred: false },
  { id: '-ne', label: '-ne (not equals)', numericPreferred: false },
  { id: '-like', label: '-like (wildcard *)', numericPreferred: false },
  { id: '-match', label: '-match (regex)', numericPreferred: false },
];

export const PIPELINE_PRESETS = [
  {
    id: 'top-cpu',
    title: 'Top 5 Heavy Processes',
    config: {
      sourceKey: 'Get-Process',
      whereEnabled: true,
      whereProperty: 'CPU',
      whereOperator: '-gt',
      whereValue: '20',
      sortEnabled: true,
      sortProperty: 'WorkingSetMB',
      sortDescending: true,
      outputMode: 'Select-Object',
      selectedColumns: ['ProcessName', 'Id', 'CPU', 'WorkingSetMB'],
      firstCount: 5,
      csvPath: './top-processes.csv',
    },
  },
  {
    id: 'stopped-auto-svc',
    title: 'Stopped Auto Services',
    config: {
      sourceKey: 'Get-Service',
      whereEnabled: true,
      whereProperty: 'Status',
      whereOperator: '-eq',
      whereValue: 'Stopped',
      sortEnabled: true,
      sortProperty: 'Name',
      sortDescending: false,
      outputMode: 'Select-Object',
      selectedColumns: ['Name', 'Status', 'StartType', 'DisplayName'],
      firstCount: 8,
      csvPath: './stopped-services.csv',
    },
  },
  {
    id: 'large-logs-csv',
    title: 'Large .log Files → CSV',
    config: {
      sourceKey: 'Get-ChildItem',
      whereEnabled: true,
      whereProperty: 'Name',
      whereOperator: '-like',
      whereValue: '*.log',
      sortEnabled: true,
      sortProperty: 'LengthKB',
      sortDescending: true,
      outputMode: 'Export-Csv',
      selectedColumns: ['Name', 'LengthKB', 'LastWriteDaysAgo'],
      firstCount: 5,
      csvPath: './large-logs.csv',
    },
  },
  {
    id: 'established-sockets',
    title: 'Established TCP Sockets',
    config: {
      sourceKey: 'Get-NetTCPConnection',
      whereEnabled: true,
      whereProperty: 'State',
      whereOperator: '-eq',
      whereValue: 'Established',
      sortEnabled: true,
      sortProperty: 'LocalPort',
      sortDescending: false,
      outputMode: 'Select-Object',
      selectedColumns: ['LocalPort', 'RemoteAddress', 'RemotePort', 'ProcessName'],
      firstCount: 8,
      csvPath: './tcp-sockets.csv',
    },
  },
  {
    id: 'recent-errors',
    title: 'Recent System Errors',
    config: {
      sourceKey: 'Get-EventLog',
      whereEnabled: true,
      whereProperty: 'EntryType',
      whereOperator: '-eq',
      whereValue: 'Error',
      sortEnabled: true,
      sortProperty: 'AgeHours',
      sortDescending: false,
      outputMode: 'Select-Object',
      selectedColumns: ['EventID', 'Source', 'AgeHours', 'Message'],
      firstCount: 5,
      csvPath: './system-errors.csv',
    },
  },
];

function wildcardToRegex(pattern) {
  const escaped = String(pattern)
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '.*')
    .replace(/\?/g, '.');
  return new RegExp(`^${escaped}$`, 'i');
}

function matchCondition(rawVal, operator, targetRaw, fieldType) {
  if (fieldType === 'number' && ['-gt', '-ge', '-lt', '-le', '-eq', '-ne'].includes(operator)) {
    const left = Number(rawVal);
    const right = Number(targetRaw);
    if (!Number.isFinite(left) || !Number.isFinite(right)) return false;
    switch (operator) {
      case '-gt':
        return left > right;
      case '-ge':
        return left >= right;
      case '-lt':
        return left < right;
      case '-le':
        return left <= right;
      case '-eq':
        return left === right;
      case '-ne':
        return left !== right;
      default:
        return true;
    }
  }

  const leftStr = String(rawVal ?? '');
  const rightStr = String(targetRaw ?? '');
  switch (operator) {
    case '-eq':
      return leftStr.toLowerCase() === rightStr.toLowerCase();
    case '-ne':
      return leftStr.toLowerCase() !== rightStr.toLowerCase();
    case '-like':
      return wildcardToRegex(rightStr).test(leftStr);
    case '-match':
      try {
        return new RegExp(rightStr, 'i').test(leftStr);
      } catch {
        return false;
      }
    case '-gt':
      return leftStr.localeCompare(rightStr, undefined, { sensitivity: 'base' }) > 0;
    case '-ge':
      return leftStr.localeCompare(rightStr, undefined, { sensitivity: 'base' }) >= 0;
    case '-lt':
      return leftStr.localeCompare(rightStr, undefined, { sensitivity: 'base' }) < 0;
    case '-le':
      return leftStr.localeCompare(rightStr, undefined, { sensitivity: 'base' }) <= 0;
    default:
      return true;
  }
}

export function formatPsLiteral(value, fieldType) {
  const trimmed = String(value ?? '').trim();
  if (fieldType === 'number' && trimmed !== '' && Number.isFinite(Number(trimmed))) {
    return trimmed;
  }
  const safe = trimmed.replace(/'/g, "''");
  return `'${safe}'`;
}

export function buildPowerShellCommand(config, multiline = false) {
  const src = PIPELINE_SOURCES[config.sourceKey] || PIPELINE_SOURCES['Get-Process'];
  const fieldMeta = src.fields.find((f) => f.name === config.whereProperty) || src.fields[0];
  const stages = [src.cmdlet];

  if (config.whereEnabled && config.whereProperty && String(config.whereValue ?? '').trim() !== '') {
    const lit = formatPsLiteral(config.whereValue, fieldMeta?.type || 'string');
    stages.push(`Where-Object { $_.${config.whereProperty} ${config.whereOperator} ${lit} }`);
  }

  if (config.sortEnabled && config.sortProperty) {
    stages.push(
      `Sort-Object -Property ${config.sortProperty}${config.sortDescending ? ' -Descending' : ''}`
    );
  }

  const cols =
    Array.isArray(config.selectedColumns) && config.selectedColumns.length > 0
      ? config.selectedColumns
      : src.defaultCols;
  const firstFlag =
    Number.isInteger(Number(config.firstCount)) &&
    Number(config.firstCount) > 0 &&
    Number(config.firstCount) < src.rows.length
      ? ` -First ${Number(config.firstCount)}`
      : '';

  stages.push(`Select-Object${firstFlag} -Property ${cols.join(', ')}`);

  if (config.outputMode === 'Export-Csv') {
    const cleanPath = (config.csvPath || './report.csv').trim() || './report.csv';
    stages.push(`Export-Csv -Path '${cleanPath.replace(/'/g, "''")}' -NoTypeInformation`);
  }

  return multiline ? stages.join(' |\n  ') : stages.join(' | ');
}

function escapeCsvCell(val) {
  const s = String(val ?? '');
  return `"${s.replace(/"/g, '""')}"`;
}

export function executePipeline(config) {
  const src = PIPELINE_SOURCES[config.sourceKey] || PIPELINE_SOURCES['Get-Process'];
  const fieldMeta = src.fields.find((f) => f.name === config.whereProperty) || src.fields[0];
  const sortMeta = src.fields.find((f) => f.name === config.sortProperty) || src.fields[0];

  let working = src.rows.map((r) => ({ ...r }));
  const sourceCount = working.length;

  if (config.whereEnabled && config.whereProperty && String(config.whereValue ?? '').trim() !== '') {
    working = working.filter((row) =>
      matchCondition(
        row[config.whereProperty],
        config.whereOperator,
        config.whereValue,
        fieldMeta?.type || 'string'
      )
    );
  }
  const filteredCount = working.length;

  if (config.sortEnabled && config.sortProperty) {
    const dir = config.sortDescending ? -1 : 1;
    working.sort((a, b) => {
      const av = a[config.sortProperty];
      const bv = b[config.sortProperty];
      if (sortMeta?.type === 'number') {
        return (Number(av) - Number(bv)) * dir;
      }
      return String(av).localeCompare(String(bv), undefined, { sensitivity: 'base' }) * dir;
    });
  }

  const limit = Math.max(1, Math.min(src.rows.length, Number(config.firstCount) || src.rows.length));
  const sliced = working.slice(0, limit);

  const columns =
    Array.isArray(config.selectedColumns) && config.selectedColumns.length > 0
      ? config.selectedColumns
      : src.defaultCols;

  const projectedRows = sliced.map((row) => {
    const out = {};
    for (const col of columns) {
      out[col] = row[col];
    }
    return out;
  });

  const csvLines = [
    columns.map(escapeCsvCell).join(','),
    ...projectedRows.map((row) => columns.map((c) => escapeCsvCell(row[c])).join(',')),
  ];

  return {
    sourceCount,
    filteredCount,
    outputCount: projectedRows.length,
    columns,
    rows: projectedRows,
    csvPreview: csvLines.join('\n'),
    oneLineCommand: buildPowerShellCommand(config, false),
    formattedCommand: buildPowerShellCommand(config, true),
  };
}
