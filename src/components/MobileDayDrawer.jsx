import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CURRICULUM, WEEK_SUMMARIES } from '../data/curriculum';
import useCourseProgress from '../hooks/useCourseProgress';

export default function MobileDayDrawer({ open, onClose }) {
  const location = useLocation();
  const [weekTab, setWeekTab] = useState('all');
  const [search, setSearch] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [exported, setExported] = useState(false);

  const {
    completedDays,
    percent,
    totalXp,
    streak,
    toggleDay,
    exportProgress,
    resetProgress,
  } = useCourseProgress();

  const days = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CURRICULUM.filter((d) => {
      if (weekTab !== 'all' && d.week !== Number(weekTab)) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        `day ${d.day}`.includes(q) ||
        d.commands.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [weekTab, search]);

  if (!open) return null;

  return (
    <div className="ps-drawer-overlay" onClick={onClose} role="presentation">
      <aside
        className="ps-day-drawer"
        onClick={(e) => e.stopPropagation()}
        aria-label="30-Day PowerShell Day Navigator"
      >
        <div className="ps-drawer-head">
          <div>
            <p className="eyebrow">30-DAY NAVIGATOR</p>
            <h2>PowerShell Track</h2>
          </div>
          <button
            type="button"
            className="ps-drawer-close"
            onClick={onClose}
            aria-label="Close day navigator"
          >
            ✕
          </button>
        </div>

        <div className="ps-drawer-stats">
          <div>
            <span>Completed</span>
            <strong>{completedDays.length}/30 ({percent}%)</strong>
          </div>
          <div>
            <span>XP</span>
            <strong>⚡ {totalXp}</strong>
          </div>
          <div>
            <span>Streak</span>
            <strong>🔥 {streak.current}d</strong>
          </div>
        </div>

        <div className="ps-drawer-filters">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter day or cmdlet..."
            aria-label="Filter days in navigator"
            className="ps-drawer-search"
          />
          <div className="ps-drawer-weeks">
            <button
              type="button"
              className={weekTab === 'all' ? 'active' : ''}
              onClick={() => setWeekTab('all')}
            >
              All
            </button>
            {WEEK_SUMMARIES.map((w) => (
              <button
                key={w.week}
                type="button"
                className={weekTab === String(w.week) ? 'active' : ''}
                onClick={() => setWeekTab(String(w.week))}
              >
                W{w.week}
              </button>
            ))}
          </div>
        </div>

        <nav className="ps-drawer-list">
          {days.map((item) => {
            const done = completedDays.includes(item.day);
            const active = location.pathname === `/day/${item.day}`;
            return (
              <div
                key={item.day}
                className={`ps-drawer-item ${active ? 'is-active' : ''} ${done ? 'is-done' : ''}`}
              >
                <button
                  type="button"
                  className="ps-drawer-check"
                  onClick={() => toggleDay(item.day)}
                  aria-label={`Toggle Day ${item.day} complete`}
                >
                  {done ? '✓' : '○'}
                </button>
                <Link
                  to={`/day/${item.day}`}
                  onClick={onClose}
                  className="ps-drawer-link"
                >
                  <span className="ps-drawer-daynum">
                    Day {String(item.day).padStart(2, '0')} · W{item.week}
                  </span>
                  <span className="ps-drawer-title">{item.title}</span>
                </Link>
              </div>
            );
          })}
        </nav>

        <div className="ps-drawer-foot">
          <button
            type="button"
            className="btn btn-ghost ps-drawer-foot-btn"
            onClick={() => {
              exportProgress();
              setExported(true);
              setTimeout(() => setExported(false), 1600);
            }}
          >
            {exported ? '✓ Exported' : '⬇ Export JSON'}
          </button>
          {!confirmReset ? (
            <button
              type="button"
              className="btn btn-muted ps-drawer-foot-btn"
              onClick={() => setConfirmReset(true)}
            >
              Reset
            </button>
          ) : (
            <button
              type="button"
              className="btn ps-drawer-danger-btn"
              onClick={() => {
                resetProgress();
                setConfirmReset(false);
              }}
            >
              Confirm Reset
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
