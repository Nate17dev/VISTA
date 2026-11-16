import { useState } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppStateProvider, useAppState } from '@/hooks/useAppState';
import { ToastProvider } from '@/components/ui';
import { VistaCursor, cursorSupported } from '@/components/cursor/VistaCursor';
import { TitleBar } from '@/layouts/TitleBar';
import { AppShell } from '@/layouts/AppShell';
import { BootScreen } from '@/pages/BootScreen';
import { Login } from '@/pages/Login';
import { Dashboard } from '@/pages/Dashboard';
import { Targets } from '@/pages/Targets';
import { AddTarget } from '@/pages/AddTarget';
import { AssetInventory } from '@/pages/AssetInventory';
import { AssetDetail } from '@/pages/AssetDetail';
import { Scans } from '@/pages/Scans';
import { ScanConfigure } from '@/pages/ScanConfigure';
import { ScanMonitor } from '@/pages/ScanMonitor';
import { Vulnerabilities } from '@/pages/Vulnerabilities';
import { VulnerabilityDetail } from '@/pages/VulnerabilityDetail';
import { AIIntelligence } from '@/pages/AIIntelligence';
import { RemediationCenter } from '@/pages/RemediationCenter';
import { RemediationDetail } from '@/pages/RemediationDetail';
import { Verification } from '@/pages/Verification';
import { Reports } from '@/pages/Reports';
import { ActivityLogPage } from '@/pages/ActivityLog';
import { SettingsPage } from '@/pages/Settings';

/** HashRouter is required: the packaged app is served over file://. */
function Routed(): JSX.Element {
  const { session } = useAppState();

  if (!session) {
    return (
      <Routes>
        <Route path="*" element={<Login />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/targets" element={<Targets />} />
        <Route path="/targets/new" element={<AddTarget />} />
        <Route path="/assets" element={<AssetInventory />} />
        <Route path="/assets/:assetId" element={<AssetDetail />} />
        <Route path="/scans" element={<Scans />} />
        <Route path="/scans/configure" element={<ScanConfigure />} />
        <Route path="/scans/:scanId" element={<ScanMonitor />} />
        <Route path="/vulnerabilities" element={<Vulnerabilities />} />
        <Route path="/vulnerabilities/:findingId" element={<VulnerabilityDetail />} />
        <Route path="/ai" element={<AIIntelligence />} />
        <Route path="/remediation" element={<RemediationCenter />} />
        <Route path="/remediation/:remediationId" element={<RemediationDetail />} />
        <Route path="/verification" element={<Verification />} />
        <Route path="/verification/:verificationId" element={<Verification />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/activity" element={<ActivityLogPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/settings/:section" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
}

function Chrome(): JSX.Element {
  const { cursorEnabled } = useAppState();
  return (
    <>
      <TitleBar />
      <div className="relative min-h-0 flex-1">
        <Routed />
      </div>
      <VistaCursor enabled={cursorEnabled && cursorSupported()} />
    </>
  );
}

export function App(): JSX.Element {
  const [booted, setBooted] = useState(false);

  return (
    <AppStateProvider>
      <ToastProvider>
        <div className="flex h-full flex-col bg-canvas">
          {booted ? (
            <HashRouter>
              <Chrome />
            </HashRouter>
          ) : (
            <>
              <TitleBar />
              <div className="relative min-h-0 flex-1">
                <BootScreen onDone={() => setBooted(true)} />
              </div>
            </>
          )}
        </div>
      </ToastProvider>
    </AppStateProvider>
  );
}
