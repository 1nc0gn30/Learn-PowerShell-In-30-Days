import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  PIPELINE_PRESETS,
  PIPELINE_SOURCES,
  buildPowerShellCommand,
  executePipeline,
} from '../src/lib/psPipelineEngine.js';

describe('Wave 3 PowerShell 4-Stage Pipeline Composer Engine', () => {
  it('exposes all 5 required source cmdlets with structured sample datasets', () => {
    const required = [
      'Get-Process',
      'Get-Service',
      'Get-ChildItem',
      'Get-NetTCPConnection',
      'Get-EventLog',
    ];
    for (const key of required) {
      assert.ok(PIPELINE_SOURCES[key], `Missing source ${key}`);
      assert.ok(PIPELINE_SOURCES[key].rows.length >= 6, `${key} needs realistic rows`);
      assert.ok(PIPELINE_SOURCES[key].fields.length >= 4, `${key} needs typed fields`);
    }
  });

  it('executes Where-Object numeric filtering, Sort-Object -Descending, and Select-Object -First accurately', () => {
    const res = executePipeline({
      sourceKey: 'Get-Process',
      whereEnabled: true,
      whereProperty: 'CPU',
      whereOperator: '-gt',
      whereValue: '40',
      sortEnabled: true,
      sortProperty: 'WorkingSetMB',
      sortDescending: true,
      outputMode: 'Select-Object',
      selectedColumns: ['ProcessName', 'CPU', 'WorkingSetMB'],
      firstCount: 3,
      csvPath: './out.csv',
    });

    assert.equal(res.sourceCount, 8);
    assert.equal(res.filteredCount, 5);
    assert.equal(res.outputCount, 3);
    assert.deepEqual(res.columns, ['ProcessName', 'CPU', 'WorkingSetMB']);
    assert.equal(res.rows[0].ProcessName, 'chrome');
    assert.ok(res.rows[0].WorkingSetMB >= res.rows[1].WorkingSetMB);
    assert.match(
      res.oneLineCommand,
      /Get-Process \| Where-Object \{ \$_\.CPU -gt 40 \} \| Sort-Object -Property WorkingSetMB -Descending \| Select-Object -First 3 -Property ProcessName, CPU, WorkingSetMB/
    );
  });

  it('supports -like wildcard filtering and Export-Csv -NoTypeInformation output', () => {
    const res = executePipeline({
      sourceKey: 'Get-ChildItem',
      whereEnabled: true,
      whereProperty: 'Name',
      whereOperator: '-like',
      whereValue: '*.log',
      sortEnabled: true,
      sortProperty: 'LengthKB',
      sortDescending: true,
      outputMode: 'Export-Csv',
      selectedColumns: ['Name', 'LengthKB'],
      firstCount: 5,
      csvPath: './logs.csv',
    });

    assert.equal(res.filteredCount, 3);
    assert.equal(res.rows[0].Name, 'access.log');
    assert.match(res.oneLineCommand, /Export-Csv -Path '\.\/logs\.csv' -NoTypeInformation/);
    assert.match(res.csvPreview, /^"Name","LengthKB"\n"access\.log","2310"/);
  });

  it('runs all 5 presets cleanly and produces valid PowerShell 7 syntax', () => {
    assert.equal(PIPELINE_PRESETS.length, 5);
    for (const preset of PIPELINE_PRESETS) {
      const out = executePipeline(preset.config);
      assert.ok(out.outputCount >= 1, `Preset ${preset.id} returned 0 rows`);
      const formatted = buildPowerShellCommand(preset.config, true);
      assert.ok(formatted.includes('|\n  '), `Preset ${preset.id} should format multi-line`);
    }
  });
});
