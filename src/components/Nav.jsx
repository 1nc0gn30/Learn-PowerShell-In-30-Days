import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import useCourseProgress from '../hooks/useCourseProgress';
import MobileDayDrawer from './MobileDayDrawer';

export default function Nav() {
  const { percent, completedDays, totalXp, streak } = useCourseProgress();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      <header className="site-header">
        <div className="top-strip" aria-hidden="true" />
        <nav className="nav" aria-label="Main navigation">
          <div className="nav-brand-row">
            <button
              type="button"
              className="nav-drawer-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label="Days — Open 30-day curriculum drawer"
            >
              ☰ Days
            </button>

            <Link className="brand" to="/">
              <span className="brand-badge">PS</span>
              <span className="brand-copy">
                <strong>Learn PowerShell in 30 Days</strong>
                <small>Offline Sandbox + 30-Day Track</small>
              </span>
            </Link>
          </div>

          <div className="nav-links">
            <NavLink to="/" end>
              Curriculum
            </NavLink>
            <NavLink to="/drill">⚡ 5m Drill</NavLink>
            <NavLink to="/pipeline">🔗 Pipeline</NavLink>
            <NavLink to="/cheatsheet">📖 Cheat Sheet</NavLink>
            <a href="/#ps-sandbox">Sandbox</a>
            <NavLink to="/projects">Capstones</NavLink>
          </div>

          <div className="nav-progress" aria-label="Course progress">
            <div className="nav-progress-meta">
              <span>{completedDays.length}/30</span>
              <span className="nav-xp-pill">⚡ {totalXp} XP</span>
              <span className="nav-streak-pill">🔥 {streak.current}d</span>
            </div>
            <div
              className="progress-rail"
              role="progressbar"
              aria-label="30-day PowerShell course progress"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="progress-fill" style={{ width: `${percent}%` }} />
            </div>
          </div>
        </nav>
      </header>

      <MobileDayDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  );
}
