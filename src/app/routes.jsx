import { Route, Routes } from 'react-router-dom';
import Home from '../pages/Home';
import DayDetail from '../pages/DayDetail';
import Projects from '../pages/Projects';
import NotFound from '../pages/NotFound';
import PowerShellDailyToolkit from '../components/PowerShellDailyToolkit';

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
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/drill" element={<DrillPage />} />
      <Route path="/cheatsheet" element={<CheatSheetPage />} />
      <Route path="/pipeline" element={<PipelinePage />} />
      <Route path="/day/:dayNumber" element={<DayDetail />} />
      <Route path="/projects" element={<Projects />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
