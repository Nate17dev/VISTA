import { lazy, useCallback, useState } from 'react';
import { HashRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { SessionProvider, useSession } from '@/app/session';
import { Shell } from '@/app/Shell';
import { TitleBar } from '@/app/TitleBar';
import { BootScreen, LoginScreen, shouldBoot } from '@/app/Intro';
import { ToastProvider } from '@/ui';

// One chunk per section: the console loads only what is opened.
const named = <K extends string>(loader: () => Promise<Record<K, () => JSX.Element>>, name: K) =>
  lazy(() => loader().then((m) => ({ default: m[name] })));

const DashboardPage = named(() => import('@/pages/Dashboard'), 'DashboardPage');
const ScansPage = named(() => import('@/pages/Scans'), 'ScansPage');
const SimulatorPage = named(() => import('@/pages/Simulator'), 'SimulatorPage');
const AttackPathsPage = named(() => import('@/pages/AttackPaths'), 'AttackPathsPage');
const CoveragePage = named(() => import('@/pages/Coverage'), 'CoveragePage');
const AssetsPage = named(() => import('@/pages/Assets'), 'AssetsPage');
const VulnerabilitiesPage = named(() => import('@/pages/Vulnerabilities'), 'VulnerabilitiesPage');
const AnalystPage = named(() => import('@/pages/Analyst'), 'AnalystPage');
const RemediationPage = named(() => import('@/pages/Remediation'), 'RemediationPage');
const AttackSurfacePage = named(() => import('@/pages/AttackSurface'), 'AttackSurfacePage');
const ProgressPage = named(() => import('@/pages/Progress'), 'ProgressPage');
const ReportsPage = named(() => import('@/pages/Reports'), 'ReportsPage');
const ActivityPage = named(() => import('@/pages/Activity'), 'ActivityPage');
const ToolsPage = named(() => import('@/pages/Tools'), 'ToolsPage');
const SettingsPage = named(() => import('@/pages/Settings'), 'SettingsPage');
const PdfScannerPage = named(() => import('@/pages/PdfScanner'), 'PdfScannerPage');
const ReconPage = named(() => import('@/pages/Recon'), 'ReconPage');

/** Old links keep working. */
function Redirect({ to }: { to: (id?: string) => string }): JSX.Element {
  const { id } = useParams();
  return <Navigate to={to(id)} replace />;
}

/** HashRouter: the packaged app is served from file://. */
function Routed(): JSX.Element {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Shell />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/scans" element={<ScansPage />} />
          <Route path="/scans/:scanId" element={<ScansPage />} />
          <Route path="/blind-spots" element={<CoveragePage />} />
          <Route path="/assets" element={<AssetsPage />} />
          <Route path="/vulnerabilities" element={<VulnerabilitiesPage />} />
          <Route path="/vulnerabilities/:findingId" element={<VulnerabilitiesPage />} />
          <Route path="/analyst" element={<AnalystPage />} />
          <Route path="/analyst/:findingId" element={<AnalystPage />} />
          <Route path="/remediation" element={<RemediationPage />} />
          <Route path="/remediation/:findingId" element={<RemediationPage />} />
          <Route path="/attack-paths" element={<AttackPathsPage />} />
          <Route path="/fix-simulator" element={<SimulatorPage />} />
          <Route path="/attack-surface" element={<AttackSurfacePage />} />
          <Route path="/recon" element={<ReconPage />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/activity" element={<ActivityPage />} />
          <Route path="/pdf-scanner" element={<PdfScannerPage />} />
          <Route path="/pdf-scanner/:analysisId" element={<PdfScannerPage />} />
          <Route path="/tools" element={<ToolsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/settings/:section" element={<SettingsPage />} />

          <Route path="/overview" element={<Navigate to="/dashboard" replace />} />
          <Route path="/scanner" element={<Navigate to="/scans" replace />} />
          <Route path="/history" element={<Navigate to="/scans" replace />} />
          <Route path="/history/:id" element={<Redirect to={(id) => `/scans/${id}`} />} />
          <Route path="/analysis" element={<Navigate to="/analyst" replace />} />
          <Route path="/analysis/:id" element={<Redirect to={(id) => `/analyst/${id}`} />} />
          <Route path="/prioritization" element={<Navigate to="/vulnerabilities?view=priority" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}

function Stage(): JSX.Element | null {
  const { ready, operator, prefs } = useSession();
  const [booting, setBooting] = useState(() => shouldBoot(prefs.motion));
  const finishBoot = useCallback(() => setBooting(false), []);

  if (!ready) return null;
  const phase = booting ? 'boot' : operator ? 'app' : 'login';

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={phase}
        className="flex min-h-0 flex-1 flex-col"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
      >
        {phase === 'boot' && <BootScreen onDone={finishBoot} />}
        {phase === 'login' && <LoginScreen />}
        {phase === 'app' && <Routed />}
      </motion.div>
    </AnimatePresence>
  );
}

function Themed(): JSX.Element {
  const { prefs } = useSession();
  return (
    <MotionConfig reducedMotion={prefs.motion === 'reduced' ? 'always' : 'user'}>
      <div className="flex h-full flex-col">
        <TitleBar />
        <Stage />
      </div>
    </MotionConfig>
  );
}

export function App(): JSX.Element {
  return (
    <SessionProvider>
      <ToastProvider>
        <Themed />
      </ToastProvider>
    </SessionProvider>
  );
}
