import { useEffect, useMemo, useState } from 'react';
import {
  PS_DRILL_CARDS,
  PS_CHEAT_SHEET,
  loadPsDrillState,
  savePsDrillState,
  applyPsSm2Review,
  getDuePsCards,
} from '../data/psDailyToolkit';
import useCourseProgress from '../hooks/useCourseProgress';
import PowerShellPipelineComposer from './PowerShellPipelineComposer';

export function PowerShellCommuteDrillPanel() {
  const { recordDrillXp } = useCourseProgress();
  const [state, setState] = useState(() => loadPsDrillState());
  const [mode, setMode] = useState('flashcards');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [practiceAll, setPracticeAll] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState(null);
  const [cardOffset, setCardOffset] = useState(0);
  const [copiedId, setCopiedId] = useState(null);
  const [lastXpFlash, setLastXpFlash] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [timerActive, setTimerActive] = useState(false);

  useEffect(() => {
    if (!timerActive || secondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerActive, secondsLeft]);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(PS_DRILL_CARDS.map((c) => c.category)))],
    []
  );

  const filteredDeck = useMemo(
    () =>
      selectedCategory === 'All'
        ? PS_DRILL_CARDS
        : PS_DRILL_CARDS.filter((c) => c.category === selectedCategory),
    [selectedCategory]
  );

  const dueCards = useMemo(() => getDuePsCards(filteredDeck, state), [filteredDeck, state]);
  const activeQueue = practiceAll || dueCards.length === 0 ? filteredDeck : dueCards;
  const activeCard = activeQueue.length > 0 ? activeQueue[cardOffset % activeQueue.length] : null;
  const activeBox = activeCard ? state.cards[activeCard.id]?.box ?? 1 : 1;

  const accuracyPct =
    state.totalReviewed > 0 ? Math.round((state.totalCorrect / state.totalReviewed) * 100) : 100;

  const triggerReview = (rating) => {
    if (!activeCard) return;
    if (!timerActive && secondsLeft > 0) setTimerActive(true);
    const { next, xpDelta } = applyPsSm2Review(state, activeCard.id, rating);
    savePsDrillState(next);
    setState(next);
    recordDrillXp(xpDelta);
    setLastXpFlash(`+${xpDelta} XP`);
    window.setTimeout(() => setLastXpFlash(null), 1100);
    setFlipped(false);
    setSelectedChoice(null);
    setCardOffset((n) => n + 1);
  };

  const handleSelectQuizChoice = (idx) => {
    if (!activeCard || selectedChoice !== null) return;
    if (!timerActive && secondsLeft > 0) setTimerActive(true);
    setSelectedChoice(idx);
    const ok = idx === activeCard.correctIndex;
    const { next, xpDelta } = applyPsSm2Review(state, activeCard.id, ok ? 'good' : 'again');
    savePsDrillState(next);
    setState(next);
    recordDrillXp(xpDelta);
    setLastXpFlash(`+${xpDelta} XP`);
    window.setTimeout(() => setLastXpFlash(null), 1100);
  };

  const handleCopy = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1400);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="ps-toolkit-body">
      <div className="ps-toolkit-head">
        <div>
          <p className="eyebrow">SM-2 SPACED REPETITION • OFFLINE</p>
          <h3>⚡ 5-Minute PowerShell Commute Drill</h3>
        </div>
        <div className="ps-toolkit-controls">
          <button
            type="button"
            className="ps-chip-btn"
            onClick={() => {
              if (secondsLeft === 0) {
                setSecondsLeft(300);
                setTimerActive(true);
              } else {
                setTimerActive((t) => !t);
              }
            }}
            title="Toggle 5-minute commute timer"
          >
            ⏱ {mins}:{secs}
          </button>
          <div className="ps-seg-group" role="tablist" aria-label="Drill mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'flashcards'}
              className={mode === 'flashcards' ? 'active' : ''}
              onClick={() => {
                setMode('flashcards');
                setFlipped(false);
                setSelectedChoice(null);
              }}
            >
              Flashcards
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'quiz'}
              className={mode === 'quiz' ? 'active' : ''}
              onClick={() => {
                setMode('quiz');
                setFlipped(false);
                setSelectedChoice(null);
              }}
            >
              Rapid Quiz
            </button>
          </div>
        </div>
      </div>

      <div className="ps-drill-stats">
        <div className="ps-stat-box">
          <span>Due Now</span>
          <strong>
            {dueCards.length}/{filteredDeck.length}
          </strong>
        </div>
        <div className="ps-stat-box">
          <span>Accuracy</span>
          <strong className="ps-stat-ok">{accuracyPct}%</strong>
        </div>
        <div className="ps-stat-box">
          <span>Drill Streak</span>
          <strong>
            {state.sessionStreak} <small>(best {state.bestSessionStreak})</small>
          </strong>
        </div>
        <div className="ps-stat-box">
          <span>Drill XP</span>
          <strong>
            +{state.drillXp} {lastXpFlash && <em className="ps-xp-pop">{lastXpFlash}</em>}
          </strong>
        </div>
      </div>

      <div className="ps-cat-pills">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`ps-cat-pill ${selectedCategory === cat ? 'active' : ''}`}
            onClick={() => {
              setSelectedCategory(cat);
              setCardOffset(0);
              setFlipped(false);
              setSelectedChoice(null);
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {dueCards.length === 0 && !practiceAll && (
        <div className="ps-caught-up">
          <span>✓ All {filteredDeck.length} cards caught up! Practice full deck anytime.</span>
          <button type="button" className="btn" onClick={() => setPracticeAll(true)}>
            Practice Full Deck
          </button>
        </div>
      )}

      {activeCard && (
        <article className="ps-drill-card">
          <div className="ps-drill-card-bar">
            <span className="ps-drill-cat">{activeCard.category}</span>
            <span className="ps-drill-meta">
              Box {activeBox}/5 · Card {(cardOffset % activeQueue.length) + 1}/{activeQueue.length}
            </span>
          </div>

          <h4 className="ps-drill-prompt">{activeCard.prompt}</h4>

          {activeCard.code && (
            <pre className="ps-code-block">
              <code>{activeCard.code}</code>
            </pre>
          )}

          {mode === 'flashcards' ? (
            !flipped ? (
              <button
                type="button"
                className="btn ps-reveal-btn"
                onClick={() => setFlipped(true)}
              >
                ↻ Tap to Reveal Answer &amp; Cmdlet Idiom
              </button>
            ) : (
              <div className="ps-answer-stage">
                <div className="ps-answer-card">
                  <span className="ps-answer-label">Answer</span>
                  <p>{activeCard.answer}</p>
                  <p className="ps-gotcha-line">
                    <strong>Gotcha:</strong> {activeCard.gotcha}
                  </p>
                </div>

                {activeCard.snippet && (
                  <div className="ps-snippet-wrap">
                    <div className="ps-snippet-bar">
                      <span>Idiomatic PowerShell</span>
                      <button
                        type="button"
                        className="ps-copy-mini"
                        onClick={() => handleCopy(activeCard.id, activeCard.snippet)}
                      >
                        {copiedId === activeCard.id ? '✓ Copied' : 'Copy'}
                      </button>
                    </div>
                    <pre className="ps-code-block">
                      <code>{activeCard.snippet}</code>
                    </pre>
                  </div>
                )}

                <div className="ps-rate-grid">
                  <button
                    type="button"
                    className="ps-rate-btn is-again"
                    onClick={() => triggerReview('again')}
                  >
                    <strong>Again</strong>
                    <span>1m · +5 XP</span>
                  </button>
                  <button
                    type="button"
                    className="ps-rate-btn is-good"
                    onClick={() => triggerReview('good')}
                  >
                    <strong>Good</strong>
                    <span>1–3d · +15 XP</span>
                  </button>
                  <button
                    type="button"
                    className="ps-rate-btn is-easy"
                    onClick={() => triggerReview('easy')}
                  >
                    <strong>Easy</strong>
                    <span>4d+ · +25 XP</span>
                  </button>
                </div>
              </div>
            )
          ) : (
            <div className="ps-quiz-stage">
              <div className="ps-choice-stack">
                {activeCard.choices.map((choice, idx) => {
                  const picked = selectedChoice === idx;
                  const isCorrect = idx === activeCard.correctIndex;
                  const show = selectedChoice !== null;
                  let cls = 'ps-choice-item';
                  if (show && isCorrect) cls += ' is-correct';
                  else if (show && picked && !isCorrect) cls += ' is-wrong';
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={show}
                      className={cls}
                      onClick={() => handleSelectQuizChoice(idx)}
                    >
                      <span>{choice}</span>
                      {show && isCorrect && <strong>✓</strong>}
                      {show && picked && !isCorrect && <strong>✕</strong>}
                    </button>
                  );
                })}
              </div>

              {selectedChoice !== null && (
                <div className="ps-quiz-explain">
                  <p>{activeCard.answer}</p>
                  <div className="ps-quiz-explain-foot">
                    <small>{activeCard.gotcha}</small>
                    <button
                      type="button"
                      className="btn"
                      onClick={() => {
                        setSelectedChoice(null);
                        setCardOffset((n) => n + 1);
                      }}
                    >
                      Next Card →
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </article>
      )}
    </div>
  );
}

export function PowerShellCheatSheetPanel() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [copiedId, setCopiedId] = useState(null);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(PS_CHEAT_SHEET.map((i) => i.category)))],
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PS_CHEAT_SHEET.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.cmd.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [query, category]);

  const handleCopy = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="ps-toolkit-body">
      <div className="ps-toolkit-head">
        <div>
          <p className="eyebrow">INSTANT POCKET REFERENCE • 1-TAP COPY</p>
          <h3>📖 PowerShell Pipelines, AD, Net &amp; File Cmdlets</h3>
        </div>
        <span className="ps-cs-counter">
          {filtered.length}/{PS_CHEAT_SHEET.length} cmdlets
        </span>
      </div>

      <div className="ps-cs-search-wrap">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search Get-ADUser, Test-NetConnection, Select-String, Invoke-RestMethod, splatting..."
          aria-label="Search PowerShell pocket cheat sheet"
          className="ps-cs-search"
        />
      </div>

      <div className="ps-cat-pills">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`ps-cat-pill ${category === cat ? 'active' : ''}`}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="ps-cs-grid">
        {filtered.map((item) => {
          const copied = copiedId === item.id;
          return (
            <article key={item.id} className="ps-cs-card">
              <div className="ps-cs-card-head">
                <div>
                  <span className="ps-drill-cat">{item.category}</span>
                  <h4>{item.title}</h4>
                </div>
                <button
                  type="button"
                  className={`ps-copy-mini ${copied ? 'is-copied' : ''}`}
                  onClick={() => handleCopy(item.id, item.cmd)}
                  aria-label={`Copy ${item.title}`}
                >
                  {copied ? '✓ Copied' : 'Copy'}
                </button>
              </div>

              <pre className="ps-code-block">
                <code>{item.cmd}</code>
              </pre>
              <p className="ps-cs-desc">{item.description}</p>
            </article>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="ps-caught-up">
          <span>No cmdlets match “{query}”.</span>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setQuery('');
              setCategory('All');
            }}
          >
            Reset Filter
          </button>
        </div>
      )}
    </div>
  );
}

export default function PowerShellDailyToolkit({ initialTab = 'drill' }) {
  const [tab, setTab] = useState(initialTab);
  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);
  const dueCount = useMemo(
    () => getDuePsCards(PS_DRILL_CARDS, loadPsDrillState()).length,
    [tab]
  );

  return (
    <section id="ps-toolkit" className="panel ps-toolkit-panel" aria-label="Daily PowerShell Pocket Toolkit">
      <div className="ps-toolkit-tabs" role="tablist" aria-label="Pocket toolkit sections">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'drill'}
          className={`ps-toolkit-tab ${tab === 'drill' ? 'active' : ''}`}
          onClick={() => setTab('drill')}
        >
          ⚡ 5-Min Commute Drill
          {dueCount > 0 && <span className="ps-due-pill">{dueCount} due</span>}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'cheatsheet'}
          className={`ps-toolkit-tab ${tab === 'cheatsheet' ? 'active' : ''}`}
          onClick={() => setTab('cheatsheet')}
        >
          📖 Cheat Sheet ({PS_CHEAT_SHEET.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'pipeline'}
          className={`ps-toolkit-tab ${tab === 'pipeline' ? 'active' : ''}`}
          onClick={() => setTab('pipeline')}
        >
          🔗 Pipeline Composer
        </button>
      </div>

      {tab === 'drill' ? (
        <PowerShellCommuteDrillPanel />
      ) : tab === 'pipeline' ? (
        <PowerShellPipelineComposer />
      ) : (
        <PowerShellCheatSheetPanel />
      )}
    </section>
  );
}
