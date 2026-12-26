import { useRef, useState } from 'react';
import { executePowerShell, getPresetsForDay, SAMPLE_PIPELINES } from '../lib/psSandboxEngine';
import useCourseProgress from '../hooks/useCourseProgress';

const PS_QUICK_KEYS = [
  { label: '|', insert: ' | ' },
  { label: '$_', insert: '$_.' },
  { label: '-eq', insert: " -eq ''" , cursorOffset: 6 },
  { label: '-gt', insert: ' -gt ' },
  { label: '-like', insert: " -like '**'", cursorOffset: 9 },
  { label: '{ }', insert: '{  }', cursorOffset: 2 },
  { label: 'Where', insert: "Where-Object { $_. }" , cursorOffset: 18 },
  { label: 'Select', insert: 'Select-Object ' },
  { label: 'Sort', insert: 'Sort-Object -Descending' },
  { label: 'Format-Table', insert: 'Format-Table -AutoSize' },
];

export default function PowerShellSandbox({ dayNumber = null, compact = false }) {
  const { recordSandboxRun } = useCourseProgress();
  const initialCmd = dayNumber
    ? getPresetsForDay(dayNumber)[0]
    : SAMPLE_PIPELINES[0].cmd;

  const [command, setCommand] = useState(initialCmd);
  const [history, setHistory] = useState(() => {
    const first = executePowerShell(initialCmd);
    return [{ cmd: initialCmd, ...first }];
  });
  const [cmdHistory, setCmdHistory] = useState([initialCmd]);
  const [historyCursor, setHistoryCursor] = useState(-1);
  const inputRef = useRef(null);

  const runCommand = (rawCmd) => {
    const trimmed = String(rawCmd ?? command).trim();
    if (!trimmed) return;
    const res = executePowerShell(trimmed);
    if (res.cleared) {
      setHistory([]);
      setCommand('');
      return;
    }
    setHistory((prev) => [{ cmd: trimmed, ...res }, ...prev].slice(0, 8));
    setCmdHistory((prev) => [trimmed, ...prev.filter((c) => c !== trimmed)].slice(0, 20));
    setHistoryCursor(-1);
    if (res.ok) recordSandboxRun();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runCommand(command);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowUp' && cmdHistory.length > 0) {
      e.preventDefault();
      const nextIdx = Math.min(cmdHistory.length - 1, historyCursor + 1);
      setHistoryCursor(nextIdx);
      setCommand(cmdHistory[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyCursor <= 0) {
        setHistoryCursor(-1);
        setCommand('');
      } else {
        const nextIdx = historyCursor - 1;
        setHistoryCursor(nextIdx);
        setCommand(cmdHistory[nextIdx]);
      }
    }
  };

  const handleQuickInsert = (snippet, cursorOffset) => {
    const el = inputRef.current;
    const start = el ? el.selectionStart : command.length;
    const end = el ? el.selectionEnd : command.length;
    const next = command.slice(0, start) + snippet + command.slice(end);
    setCommand(next);
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      const pos = start + (cursorOffset ?? snippet.length);
      el.selectionStart = el.selectionEnd = pos;
    });
  };

  const presets = dayNumber
    ? getPresetsForDay(dayNumber).map((cmd, idx) => ({
        label: idx === 0 ? `Day ${dayNumber} Starter` : `Pipeline ${idx + 1}`,
        cmd,
      }))
    : SAMPLE_PIPELINES;

  return (
    <section
      id="ps-sandbox"
      className={`ps-sandbox-card ${compact ? 'is-compact' : ''}`}
      aria-label="Interactive PowerShell Cmdlet Sandbox"
    >
      <div className="ps-sandbox-head">
        <div>
          <p className="ps-sandbox-eyebrow">100% OFFLINE POWERSHELL 7.4 ENGINE</p>
          <h2>
            {dayNumber
              ? `Day ${dayNumber} Interactive PowerShell Pipeline Lab`
              : 'Interactive PowerShell Cmdlet & Pipeline Sandbox'}
          </h2>
          <p className="ps-sandbox-sub">
            Execute real object pipelines (<code>Get-Process</code>, <code>Get-Service</code>,{' '}
            <code>Get-ChildItem</code>, <code>Where-Object</code>, <code>Select-Object</code>,{' '}
            <code>Sort-Object</code>, <code>Format-Table</code>, <code>Test-NetConnection</code>,{' '}
            <code>Get-Help</code>) against realistic Windows sysadmin datasets.
          </p>
        </div>
        <div className="ps-sandbox-badges">
          <span className="ps-badge-live">● PS 7.4 Ready</span>
          <button
            type="button"
            className="ps-mini-btn"
            onClick={() => {
              setCommand('Get-Help');
              runCommand('Get-Help');
            }}
          >
            Get-Help
          </button>
        </div>
      </div>

      {/* One-tap Preset Pipelines */}
      <div className="ps-preset-strip" role="group" aria-label="Sample PowerShell pipelines">
        {presets.map((preset) => (
          <button
            key={preset.cmd}
            type="button"
            className="ps-preset-chip"
            onClick={() => {
              setCommand(preset.cmd);
              runCommand(preset.cmd);
            }}
            title={preset.cmd}
          >
            ▶ {preset.label}
          </button>
        ))}
      </div>

      {/* Mobile Touch Quick-Keys Bar */}
      <div className="ps-quick-keys" role="toolbar" aria-label="PowerShell quick-insert keys">
        <span className="ps-qk-label">Keys</span>
        {PS_QUICK_KEYS.map((item) => (
          <button
            key={item.label}
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => handleQuickInsert(item.insert, item.cursorOffset)}
            className="ps-qk-btn"
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Prompt Input Bar */}
      <form onSubmit={handleSubmit} className="ps-prompt-form">
        <span className="ps-prompt-prefix" aria-hidden="true">
          PS C:\Ops&gt;
        </span>
        <input
          ref={inputRef}
          type="text"
          value={command}
          onChange={(e) => setCommand(e.target.value)}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          autoComplete="off"
          placeholder="Get-Process | Sort-Object CPU -Descending | Select-Object -First 5"
          aria-label="PowerShell command input"
          className="ps-prompt-input"
        />
        <button type="submit" className="ps-run-btn">
          Run ↵
        </button>
      </form>

      {/* Terminal Output Feed */}
      <div className="ps-output-feed" aria-live="polite">
        {history.length === 0 ? (
          <p className="ps-empty-msg">
            Console cleared. Type a cmdlet or tap any sample pipeline above to execute.
          </p>
        ) : (
          history.map((entry, idx) => (
            <div key={`${entry.cmd}-${idx}`} className={`ps-output-entry ${entry.ok ? '' : 'is-err'}`}>
              <div className="ps-entry-meta">
                <code className="ps-entry-cmd">PS C:\Ops&gt; {entry.cmd}</code>
                <span className="ps-entry-stat">
                  {entry.ok
                    ? `${entry.objectCount} obj · ${entry.durationMs ?? 0.2}ms`
                    : 'Syntax / Cmdlet Error'}
                </span>
              </div>
              <pre className="ps-entry-pre">{entry.output}</pre>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
