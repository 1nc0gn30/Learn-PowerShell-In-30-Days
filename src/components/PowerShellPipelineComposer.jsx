import { useMemo, useState } from 'react';
import {
  PIPELINE_OPERATORS,
  PIPELINE_PRESETS,
  PIPELINE_SOURCES,
  executePipeline,
} from '../lib/psPipelineEngine';

const SOURCE_KEYS = Object.keys(PIPELINE_SOURCES);

export default function PowerShellPipelineComposer() {
  const initial = PIPELINE_PRESETS[0].config;
  const [config, setConfig] = useState(initial);
  const [multiline, setMultiline] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [copiedCsv, setCopiedCsv] = useState(false);

  const sourceMeta = PIPELINE_SOURCES[config.sourceKey] || PIPELINE_SOURCES['Get-Process'];
  const result = useMemo(() => executePipeline(config), [config]);

  const handleSourceChange = (nextSourceKey) => {
    const meta = PIPELINE_SOURCES[nextSourceKey];
    if (!meta) return;
    setConfig({
      sourceKey: nextSourceKey,
      whereEnabled: true,
      whereProperty: meta.defaultFilter.property,
      whereOperator: meta.defaultFilter.operator,
      whereValue: meta.defaultFilter.value,
      sortEnabled: true,
      sortProperty: meta.defaultSort.property,
      sortDescending: meta.defaultSort.descending,
      outputMode: config.outputMode,
      selectedColumns: [...meta.defaultCols],
      firstCount: 5,
      csvPath: `./${nextSourceKey.toLowerCase().replace(/^get-/, '')}-report.csv`,
    });
  };

  const toggleColumn = (colName) => {
    setConfig((prev) => {
      const exists = prev.selectedColumns.includes(colName);
      if (exists && prev.selectedColumns.length <= 1) return prev;
      const nextCols = exists
        ? prev.selectedColumns.filter((c) => c !== colName)
        : [...prev.selectedColumns, colName];
      return { ...prev, selectedColumns: nextCols };
    });
  };

  const handleCopyCommand = async () => {
    const text = multiline ? result.formattedCommand : result.oneLineCommand;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore clipboard errors
    }
    setCopiedCmd(true);
    window.setTimeout(() => setCopiedCmd(false), 1500);
  };

  const handleCopyCsv = async () => {
    try {
      await navigator.clipboard.writeText(result.csvPreview);
    } catch {
      // ignore
    }
    setCopiedCsv(true);
    window.setTimeout(() => setCopiedCsv(false), 1500);
  };

  return (
    <div className="ps-toolkit-body ps-pipe-root">
      <div className="ps-toolkit-head">
        <div>
          <p className="eyebrow">VISUAL 4-STAGE OBJECT PIPELINE • POWERSHELL 7</p>
          <h3>🔗 Interactive PowerShell Pipeline Composer</h3>
        </div>
        <div className="ps-pipe-flow-pills" aria-label="Pipeline object counts">
          <span>{result.sourceCount} in</span>
          <span aria-hidden="true">→</span>
          <span>{result.filteredCount} filtered</span>
          <span aria-hidden="true">→</span>
          <strong>{result.outputCount} out</strong>
        </div>
      </div>

      {/* Sysadmin Presets */}
      <div className="ps-cat-pills" aria-label="Pipeline presets">
        {PIPELINE_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className={`ps-cat-pill ${
              config.sourceKey === preset.config.sourceKey &&
              config.whereProperty === preset.config.whereProperty &&
              config.outputMode === preset.config.outputMode
                ? 'active'
                : ''
            }`}
            onClick={() => setConfig({ ...preset.config })}
          >
            {preset.title}
          </button>
        ))}
      </div>

      {/* 4-Stage Visual Pipeline Builder Grid */}
      <div className="ps-pipe-stages">
        {/* STAGE 1: SOURCE */}
        <section className="ps-pipe-stage" aria-label="Stage 1 Source Cmdlet">
          <div className="ps-pipe-stage-head">
            <span className="ps-pipe-num">1</span>
            <div>
              <h4>Source Cmdlet</h4>
              <small>{result.sourceCount} rich .NET objects</small>
            </div>
          </div>

          <div className="ps-pipe-source-list">
            {SOURCE_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                className={`ps-pipe-source-btn ${config.sourceKey === key ? 'active' : ''}`}
                onClick={() => handleSourceChange(key)}
              >
                <code>{key}</code>
              </button>
            ))}
          </div>
          <p className="ps-pipe-note">{sourceMeta.description}</p>
        </section>

        {/* STAGE 2: WHERE-OBJECT */}
        <section className="ps-pipe-stage" aria-label="Stage 2 Where-Object Filter">
          <div className="ps-pipe-stage-head">
            <span className="ps-pipe-num">2</span>
            <div className="ps-pipe-stage-title">
              <h4>Where-Object</h4>
              <small>{config.whereEnabled ? `${result.filteredCount} matched` : 'Bypassed'}</small>
            </div>
            <label className="ps-pipe-toggle">
              <input
                type="checkbox"
                checked={config.whereEnabled}
                onChange={(e) => setConfig((p) => ({ ...p, whereEnabled: e.target.checked }))}
              />
              <span>Active</span>
            </label>
          </div>

          <div className={`ps-pipe-fields ${!config.whereEnabled ? 'is-dim' : ''}`}>
            <label className="ps-pipe-field">
              <span>Property ($_.Name)</span>
              <select
                value={config.whereProperty}
                disabled={!config.whereEnabled}
                onChange={(e) => setConfig((p) => ({ ...p, whereProperty: e.target.value }))}
              >
                {sourceMeta.fields.map((f) => (
                  <option key={f.name} value={f.name}>
                    {f.name} ({f.type})
                  </option>
                ))}
              </select>
            </label>

            <label className="ps-pipe-field">
              <span>Operator</span>
              <select
                value={config.whereOperator}
                disabled={!config.whereEnabled}
                onChange={(e) => setConfig((p) => ({ ...p, whereOperator: e.target.value }))}
              >
                {PIPELINE_OPERATORS.map((op) => (
                  <option key={op.id} value={op.id}>
                    {op.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="ps-pipe-field">
              <span>Value / Pattern</span>
              <input
                type="text"
                value={config.whereValue}
                disabled={!config.whereEnabled}
                onChange={(e) => setConfig((p) => ({ ...p, whereValue: e.target.value }))}
                placeholder="e.g. 20, Running, *.log"
              />
            </label>
          </div>
        </section>

        {/* STAGE 3: SORT-OBJECT */}
        <section className="ps-pipe-stage" aria-label="Stage 3 Sort-Object">
          <div className="ps-pipe-stage-head">
            <span className="ps-pipe-num">3</span>
            <div className="ps-pipe-stage-title">
              <h4>Sort-Object</h4>
              <small>
                {config.sortEnabled
                  ? `${config.sortProperty} ${config.sortDescending ? '↓' : '↑'}`
                  : 'Original order'}
              </small>
            </div>
            <label className="ps-pipe-toggle">
              <input
                type="checkbox"
                checked={config.sortEnabled}
                onChange={(e) => setConfig((p) => ({ ...p, sortEnabled: e.target.checked }))}
              />
              <span>Active</span>
            </label>
          </div>

          <div className={`ps-pipe-fields ${!config.sortEnabled ? 'is-dim' : ''}`}>
            <label className="ps-pipe-field">
              <span>Sort Property</span>
              <select
                value={config.sortProperty}
                disabled={!config.sortEnabled}
                onChange={(e) => setConfig((p) => ({ ...p, sortProperty: e.target.value }))}
              >
                {sourceMeta.fields.map((f) => (
                  <option key={f.name} value={f.name}>
                    {f.name}
                  </option>
                ))}
              </select>
            </label>

            <div className="ps-seg-group ps-pipe-dir" role="group" aria-label="Sort direction">
              <button
                type="button"
                disabled={!config.sortEnabled}
                className={!config.sortDescending ? 'active' : ''}
                onClick={() => setConfig((p) => ({ ...p, sortDescending: false }))}
              >
                Ascending ↑
              </button>
              <button
                type="button"
                disabled={!config.sortEnabled}
                className={config.sortDescending ? 'active' : ''}
                onClick={() => setConfig((p) => ({ ...p, sortDescending: true }))}
              >
                -Descending ↓
              </button>
            </div>
          </div>
        </section>

        {/* STAGE 4: SELECT-OBJECT / EXPORT-CSV */}
        <section className="ps-pipe-stage" aria-label="Stage 4 Select-Object or Export-Csv">
          <div className="ps-pipe-stage-head">
            <span className="ps-pipe-num">4</span>
            <div>
              <h4>Select / Export</h4>
              <small>{config.outputMode}</small>
            </div>
          </div>

          <div className="ps-seg-group ps-pipe-dir" role="tablist" aria-label="Output stage mode">
            <button
              type="button"
              role="tab"
              aria-selected={config.outputMode === 'Select-Object'}
              className={config.outputMode === 'Select-Object' ? 'active' : ''}
              onClick={() => setConfig((p) => ({ ...p, outputMode: 'Select-Object' }))}
            >
              Select-Object
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={config.outputMode === 'Export-Csv'}
              className={config.outputMode === 'Export-Csv' ? 'active' : ''}
              onClick={() => setConfig((p) => ({ ...p, outputMode: 'Export-Csv' }))}
            >
              Export-Csv
            </button>
          </div>

          <div className="ps-pipe-cols">
            {sourceMeta.fields.map((f) => {
              const on = config.selectedColumns.includes(f.name);
              return (
                <button
                  key={f.name}
                  type="button"
                  aria-pressed={on}
                  className={`ps-pipe-col-chip ${on ? 'active' : ''}`}
                  onClick={() => toggleColumn(f.name)}
                >
                  {on ? '✓ ' : '+ '}
                  {f.name}
                </button>
              );
            })}
          </div>

          <div className="ps-pipe-row-inline">
            <label className="ps-pipe-field">
              <span>-First N Rows</span>
              <input
                type="number"
                min={1}
                max={sourceMeta.rows.length}
                value={config.firstCount}
                onChange={(e) =>
                  setConfig((p) => ({
                    ...p,
                    firstCount: Math.max(1, Math.min(sourceMeta.rows.length, Number(e.target.value) || 1)),
                  }))
                }
              />
            </label>

            {config.outputMode === 'Export-Csv' && (
              <label className="ps-pipe-field">
                <span>CSV Output Path</span>
                <input
                  type="text"
                  value={config.csvPath}
                  onChange={(e) => setConfig((p) => ({ ...p, csvPath: e.target.value }))}
                />
              </label>
            )}
          </div>
        </section>
      </div>

      {/* Generated PowerShell 7 Command Output */}
      <div className="ps-pipe-cmd-card">
        <div className="ps-snippet-bar">
          <strong>Generated PowerShell 7 Pipeline Syntax</strong>
          <div className="ps-pipe-cmd-actions">
            <button
              type="button"
              className="ps-copy-mini"
              onClick={() => setMultiline((m) => !m)}
            >
              {multiline ? 'Single-line' : 'Multi-line'}
            </button>
            <button
              type="button"
              className={`ps-copy-mini ${copiedCmd ? 'is-copied' : ''}`}
              onClick={handleCopyCommand}
            >
              {copiedCmd ? '✓ Copied!' : 'Copy Command'}
            </button>
          </div>
        </div>
        <pre className="ps-code-block ps-pipe-code">
          <code>{multiline ? result.formattedCommand : result.oneLineCommand}</code>
        </pre>
      </div>

      {/* Live Simulated Structured Object Table */}
      <div className="ps-pipe-output-card">
        <div className="ps-snippet-bar">
          <strong>
            Live Simulated Object Stream ({result.outputCount} of {result.sourceCount} objects)
          </strong>
          <span className="ps-cs-counter">
            {config.outputMode === 'Export-Csv' ? `Writes ${config.csvPath}` : 'Format-Table preview'}
          </span>
        </div>

        {result.rows.length === 0 ? (
          <div className="ps-caught-up">
            <span>No objects matched your Where-Object predicate. Loosen the filter or disable Stage 2.</span>
          </div>
        ) : (
          <div className="ps-pipe-table-wrap">
            <table className="ps-pipe-table">
              <thead>
                <tr>
                  {result.columns.map((col) => (
                    <th key={col}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.rows.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {result.columns.map((col) => (
                      <td key={col}>{String(row[col] ?? '')}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {config.outputMode === 'Export-Csv' && result.rows.length > 0 && (
          <div className="ps-pipe-csv-box">
            <div className="ps-snippet-bar">
              <span>Simulated CSV Output ({config.csvPath})</span>
              <button
                type="button"
                className={`ps-copy-mini ${copiedCsv ? 'is-copied' : ''}`}
                onClick={handleCopyCsv}
              >
                {copiedCsv ? '✓ Copied CSV' : 'Copy CSV'}
              </button>
            </div>
            <pre className="ps-code-block">
              <code>{result.csvPreview}</code>
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
