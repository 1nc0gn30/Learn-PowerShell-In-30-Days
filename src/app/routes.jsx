import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import Home from '../pages/Home';

const DayDetail = lazy(() => import('../pages/DayDetail'));
const Projects = lazy(() => import('../pages/Projects'));
const NotFound = lazy(() => import('../pages/NotFound'));
const PowerShellDailyToolkit = lazy(() => import('../components/PowerShellDailyToolkit'));

function DrillPage() {
  return (
    <section className="page">
      <PowerShellDailyToolkit initialTab="drill" />
    </section>
  );
}

function CheatSheetPage() {
  return (
    <section className="page">
      <PowerShellDailyToolkit initialTab="cheatsheet" />
    </section>
  );
}

function PipelinePage() {
  return (
    <section className="page">
      <PowerShellDailyToolkit initialTab="pipeline" />
    </section>
  );
}

export default function RoutesConfig() {
  return (
    <Suspense fallback={<div className="panel" aria-busy="true">Loading view…</div>}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/drill" element={<DrillPage />} />
        <Route path="/cheatsheet" element={<CheatSheetPage />} />
        <Route path="/pipeline" element={<PipelinePage />} />
        <Route path="/day/:dayNumber" element={<DayDetail />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
