import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  SlidersHorizontal,
  Users,
  Cpu,
  Sparkles,
  Bell,
  KeyRound,
  ShieldCheck,
  ScrollText,
  Eye,
  EyeOff,
  Copy,
  RotateCcw,
  Trash2,
  Plus,
  Check,
  Monitor,
  MousePointer2,
  Bot,
  Info,
} from 'lucide-react';
import { PageHeader } from '@/layouts/PageHeader';
import {
  Panel,
  PanelHeader,
  Badge,
  Button,
  Field,
  Input,
  Select,
  Switch,
  Checkbox,
  SegmentedControl,
  DemoBadge,
  TableShell,
  Th,
  Td,
  Tr,
  ConfirmDialog,
  Tooltip,
  useToast,
  LinkButton,
} from '@/components/ui';
import { SCANNER_CATALOG } from '@/services/mock/scans';
import { MOCK_TEAM, ROLE_MATRIX, MOCK_API_KEYS } from '@/services/mock/org';
import { useAppState } from '@/hooks/useAppState';
import { useAppInfo } from '@/hooks/useDesktop';
import { absoluteTime, timeAgo } from '@/utils/format';
import { cn } from '@/utils/cn';
import type { ApiKey } from '@/types';

const SECTIONS = [
  { id: 'general', label: 'General', icon: <SlidersHorizontal className="h-4 w-4" /> },
  { id: 'users', label: 'Users & Roles', icon: <Users className="h-4 w-4" /> },
  { id: 'scanners', label: 'Scanner Configuration', icon: <Cpu className="h-4 w-4" /> },
  { id: 'ai', label: 'AI Configuration', icon: <Sparkles className="h-4 w-4" /> },
  { id: 'notifications', label: 'Notifications', icon: <Bell className="h-4 w-4" /> },
  { id: 'api', label: 'API Configuration', icon: <KeyRound className="h-4 w-4" /> },
  { id: 'security', label: 'Security', icon: <ShieldCheck className="h-4 w-4" /> },
  { id: 'audit', label: 'Audit Logs', icon: <ScrollText className="h-4 w-4" /> },
] as const;

type SectionId = (typeof SECTIONS)[number]['id'];

export function SettingsPage(): JSX.Element {
  const { section } = useParams();
  const navigate = useNavigate();
  const active = (SECTIONS.find((s) => s.id === section)?.id ?? 'general') as SectionId;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Settings' }]}
        title="Settings"
        description="How this VISTA installation behaves — scanning defaults, who can do what, and where results go."
        meta={<DemoBadge label="Demo configuration" />}
      />

      <div className="grid grid-cols-1 gap-4 p-4 md:p-6 lg:grid-cols-[236px_1fr]">
        <nav aria-label="Settings sections">
          <ul className="flex gap-1 overflow-x-auto scrollbar-none lg:sticky lg:top-4 lg:flex-col lg:overflow-visible">
            {SECTIONS.map((item) => {
              const isActive = item.id === active;
              return (
                <li key={item.id} className="shrink-0 lg:shrink">
                  <button
                    onClick={() => navigate(`/settings/${item.id}`)}
                    data-cursor="action"
                    className={cn(
                      'flex w-full items-center gap-2.5 whitespace-nowrap rounded-md px-3 py-2 text-left text-[13px] font-medium transition-colors',
                      isActive ? 'bg-accent/[0.1] text-accent' : 'text-ink-muted hover:bg-white/[0.05] hover:text-ink',
                    )}
                  >
                    <span className="shrink-0">{item.icon}</span>
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="min-w-0 space-y-4">
          {active === 'general' ? <GeneralSection /> : null}
          {active === 'users' ? <UsersSection /> : null}
          {active === 'scanners' ? <ScannersSection /> : null}
          {active === 'ai' ? <AiSection /> : null}
          {active === 'notifications' ? <NotificationsSection /> : null}
          {active === 'api' ? <ApiSection /> : null}
          {active === 'security' ? <SecuritySection /> : null}
          {active === 'audit' ? <AuditSection /> : null}
        </div>
      </div>
    </div>
  );
}

/* ── General ──────────────────────────────────────────────────────── */

function GeneralSection(): JSX.Element {
  const {
    theme,
    setTheme,
    motion,
    setMotion,
    cursorEnabled,
    setCursorEnabled,
    assistantEnabled,
    setAssistantEnabled,
    sidebarCollapsed,
    toggleSidebar,
    environment,
    setEnvironment,
  } = useAppState();
  const info = useAppInfo();
  const { push } = useToast();

  return (
    <>
      <Panel>
        <PanelHeader title="Workspace" subtitle="Applies to this installation" />
        <div className="space-y-5 px-5 py-4">
          <Field label="Organisation name" hint="Appears on every generated report.">
            <Input defaultValue="VISTA Demo Organisation" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Default environment" hint="Which environment a new session opens in.">
              <Select value={environment} onChange={(e) => setEnvironment(e.target.value as typeof environment)}>
                <option value="production">Production</option>
                <option value="staging">Staging</option>
                <option value="lab">Lab</option>
              </Select>
            </Field>
            <Field label="Time zone" hint="Used for timestamps and scheduled scan windows.">
              <Select defaultValue="local">
                <option value="local">System time zone</option>
                <option value="utc">UTC</option>
              </Select>
            </Field>
          </div>
        </div>
      </Panel>

      <Panel>
        <PanelHeader
          icon={<Monitor className="h-4 w-4" />}
          title="Appearance & motion"
          subtitle="Remembered between launches by the desktop shell"
        />
        <div className="space-y-4 px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[13px] text-ink">Theme</p>
              <p className="mt-0.5 text-xs text-ink-faint">VISTA is designed dark-first. Light is a legibility fallback.</p>
            </div>
            <SegmentedControl
              value={theme}
              onChange={setTheme}
              options={[
                { value: 'dark', label: 'Dark' },
                { value: 'light', label: 'Light' },
              ]}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-hairline/35 pt-4">
            <div>
              <p className="text-[13px] text-ink">Motion</p>
              <p className="mt-0.5 text-xs text-ink-faint">Reduced motion disables non-essential animation across the app.</p>
            </div>
            <SegmentedControl
              value={motion}
              onChange={setMotion}
              options={[
                { value: 'full', label: 'Full' },
                { value: 'reduced', label: 'Reduced' },
              ]}
            />
          </div>

          <div className="border-t border-hairline/35 pt-4">
            <Switch
              checked={cursorEnabled}
              onChange={setCursorEnabled}
              ariaLabel="VISTA pointer"
              label={
                <span className="inline-flex items-center gap-2">
                  <MousePointer2 className="h-3.5 w-3.5 text-accent/80" />
                  VISTA pointer
                </span>
              }
              description="The custom targeting pointer and the reactive grid behind the shell. Turning it off restores the system cursor."
            />
          </div>

          <div className="border-t border-hairline/35 pt-4">
            <Switch
              checked={assistantEnabled}
              onChange={setAssistantEnabled}
              ariaLabel="VISTA AI assistant"
              label={
                <span className="inline-flex items-center gap-2">
                  <Bot className="h-3.5 w-3.5 text-accent/80" />
                  VISTA AI assistant
                </span>
              }
              description="The flying assistant in the lower right. Turning it off removes the robot and its chat panel; the Intelligence screen is unaffected."
            />
          </div>

          <div className="border-t border-hairline/35 pt-4">
            <Switch
              checked={sidebarCollapsed}
              onChange={() => toggleSidebar()}
              label="Start with the sidebar collapsed"
              description="The sidebar state is restored on the next launch."
            />
          </div>
        </div>
      </Panel>

      <Panel>
        <PanelHeader title="About this installation" dense />
        <dl className="grid gap-x-8 gap-y-2.5 px-5 py-4 text-[12px] sm:grid-cols-2">
          <Row label="Application" value={`VISTA ${info ? `v${info.version}` : ''}`} />
          <Row label="Build" value={info?.packaged ? 'Packaged desktop build' : 'Development build'} />
          <Row label="Platform" value={info ? `${info.platform} · ${info.arch}` : '—'} />
          <Row label="Shell runtime" value={info ? `Electron ${info.electron}` : '—'} />
          <Row label="Renderer" value={info ? `Chromium ${info.chrome}` : '—'} />
          <Row label="Data source" value="Bundled demo dataset" />
        </dl>
        <div className="flex gap-2.5 border-t border-hairline/40 px-5 py-3">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-dim" />
          <p className="text-[11px] leading-relaxed text-ink-dim">
            VISTA runs as a standalone desktop application. The rendering engine is bundled with the app — no external browser is
            involved at any point.
          </p>
        </div>
      </Panel>

      <div className="flex justify-end">
        <Button
          variant="primary"
          onClick={() => push({ tone: 'success', title: 'Settings saved', detail: 'Workspace preferences updated.' })}
        >
          Save changes
        </Button>
      </div>
    </>
  );
}

/* ── Users & roles ────────────────────────────────────────────────── */

function UsersSection(): JSX.Element {
  const { push } = useToast();

  return (
    <>
      <Panel className="overflow-hidden">
        <PanelHeader
          title="Team"
          subtitle="Who can reach this installation"
          actions={
            <Button
              size="sm"
              variant="secondary"
              icon={<Plus className="h-3.5 w-3.5" />}
              onClick={() =>
                push({ tone: 'info', title: 'Invite user', detail: 'Posts to /api/settings/users in a live deployment.' })
              }
            >
              Invite
            </Button>
          }
        />
        <TableShell>
          <thead>
            <tr>
              <Th>User</Th>
              <Th>Role</Th>
              <Th>MFA</Th>
              <Th>Status</Th>
              <Th align="right">Last active</Th>
            </tr>
          </thead>
          <tbody>
            {MOCK_TEAM.map((member) => (
              <Tr key={member.id}>
                <Td>
                  <span className="block text-[13px] text-ink">{member.name}</span>
                  <span className="block text-[11px] text-ink-dim">{member.email}</span>
                </Td>
                <Td className="text-[12px] capitalize">{member.role.replace('-', ' ')}</Td>
                <Td>
                  {member.mfaEnabled ? (
                    <Badge size="xs" tone="ok" dot>
                      Enabled
                    </Badge>
                  ) : (
                    <Tooltip content="This account can be required to enrol at next sign-in." side="top">
                      <Badge size="xs" tone="bad" dot>
                        Not enrolled
                      </Badge>
                    </Tooltip>
                  )}
                </Td>
                <Td>
                  <Badge size="xs" tone={member.status === 'active' ? 'ok' : member.status === 'invited' ? 'warn' : 'muted'} dot>
                    {member.status}
                  </Badge>
                </Td>
                <Td align="right" className="text-[11px]">
                  {timeAgo(member.lastActiveAt)}
                </Td>
              </Tr>
            ))}
          </tbody>
        </TableShell>
      </Panel>

      <Panel className="overflow-hidden">
        <PanelHeader
          title="Role permissions"
          subtitle="What each role is allowed to do. Roles are fixed; capabilities are not editable per user."
        />
        <TableShell>
          <thead>
            <tr>
              <Th>Capability</Th>
              <Th align="center">Owner</Th>
              <Th align="center">Engineer</Th>
              <Th align="center">Analyst</Th>
              <Th align="center">Auditor</Th>
              <Th align="center">Viewer</Th>
            </tr>
          </thead>
          <tbody>
            {ROLE_MATRIX.map((row) => (
              <Tr key={row.capability}>
                <Td className="text-[12.5px] text-ink-muted">{row.capability}</Td>
                {([row.owner, row.engineer, row.analyst, row.auditor, row.viewer] as boolean[]).map((allowed, i) => (
                  <Td key={i} align="center">
                    {allowed ? (
                      <Check className="mx-auto h-3.5 w-3.5 text-state-ok" />
                    ) : (
                      <span className="mx-auto block h-px w-3 bg-ink-dim/50" />
                    )}
                  </Td>
                ))}
              </Tr>
            ))}
          </tbody>
        </TableShell>
      </Panel>
    </>
  );
}

/* ── Scanners ─────────────────────────────────────────────────────── */

function ScannersSection(): JSX.Element {
  const [enabled, setEnabled] = useState<Record<string, boolean>>(
    () => Object.fromEntries(SCANNER_CATALOG.map((s) => [s.id, s.enabled])) as Record<string, boolean>,
  );
  const { push } = useToast();

  return (
    <>
      <Panel>
        <PanelHeader title="Scanner engines" subtitle="Defaults applied to every new scan. A scan can still override them." />
        <div className="divide-y divide-hairline/30">
          {SCANNER_CATALOG.map((scanner) => (
            <div key={scanner.id} className="px-5 py-4">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-ink">{scanner.label}</p>
                  <p className="mt-1 text-[12px] leading-relaxed text-ink-faint">{scanner.description}</p>
                </div>
                <Switch checked={enabled[scanner.id]} onChange={(next) => setEnabled((c) => ({ ...c, [scanner.id]: next }))} />
              </div>
              {enabled[scanner.id] ? (
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  <Field label="Default scope">
                    <Input defaultValue={scanner.scope} className="h-8 text-[12px]" />
                  </Field>
                  <Field label="Timeout (seconds)">
                    <Input type="number" defaultValue={scanner.timeoutSec} className="mono h-8 text-[12px]" />
                  </Field>
                  <Field label="Intensity">
                    <Select defaultValue={scanner.intensity} className="h-8 text-[12px]">
                      <option value="passive">Passive</option>
                      <option value="balanced">Balanced</option>
                      <option value="thorough">Thorough</option>
                    </Select>
                  </Field>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </Panel>

      <Panel>
        <PanelHeader title="Global scan limits" subtitle="Applied per environment regardless of the scan profile" />
        <div className="grid gap-4 px-5 py-4 sm:grid-cols-3">
          <Field label="Production rate limit" hint="Requests per second.">
            <Input type="number" defaultValue={25} className="mono" />
          </Field>
          <Field label="Staging rate limit">
            <Input type="number" defaultValue={60} className="mono" />
          </Field>
          <Field label="Lab rate limit">
            <Input type="number" defaultValue={120} className="mono" />
          </Field>
        </div>
        <div className="space-y-3 border-t border-hairline/35 px-5 py-4">
          <Switch
            checked
            label="Require typed confirmation for deep scans on production"
            description="The operator must type the hostname before a deep production scan starts."
            onChange={() => undefined}
          />
          <Switch
            checked
            label="Block scans on assets without a recorded authorization"
            description="Strongly recommended. Disabling this is itself an audited settings change."
            onChange={() => undefined}
          />
          <Switch checked={false} label="Allow scheduled scans outside the maintenance window" onChange={() => undefined} />
        </div>
      </Panel>

      <div className="flex justify-end">
        <Button variant="primary" onClick={() => push({ tone: 'success', title: 'Scanner configuration saved' })}>
          Save changes
        </Button>
      </div>
    </>
  );
}

/* ── AI ───────────────────────────────────────────────────────────── */

function AiSection(): JSX.Element {
  const { push } = useToast();
  return (
    <>
      <Panel>
        <PanelHeader
          icon={<Sparkles className="h-4 w-4" />}
          title="VISTA Intelligence"
          subtitle="How the correlation engine participates in the workflow"
        />
        <div className="space-y-4 px-5 py-4">
          <Switch
            checked
            label="Run AI correlation after every scan"
            description="Raw scanner output is correlated into analyst-ready findings during the AI phase."
            onChange={() => undefined}
          />
          <Switch
            checked
            label="Draft remediation proposals"
            description="The engine may propose a fix. Proposals are always drafts and never applied automatically."
            onChange={() => undefined}
          />
          <Switch
            checked
            label="Require analyst validation before an AI finding changes severity"
            description="Recommended. Without it, model output can move a finding's priority on its own."
            onChange={() => undefined}
          />
          <Switch
            checked={false}
            label="Include business context from asset tags"
            description="Lets the engine reference tags such as pci or tier-1 when explaining impact."
            onChange={() => undefined}
          />
        </div>
      </Panel>

      <Panel>
        <PanelHeader title="Model & confidence" />
        <div className="grid gap-4 px-5 py-4 sm:grid-cols-2">
          <Field label="Analysis model" hint="Configured by the platform owner.">
            <Select defaultValue="v2">
              <option value="v2">vista-analyst-v2</option>
              <option value="v1">vista-analyst-v1 (legacy)</option>
            </Select>
          </Field>
          <Field label="Minimum confidence to surface" hint="Drafts below this threshold are kept but not shown on the dashboard.">
            <Input type="number" min={0} max={100} defaultValue={65} className="mono" />
          </Field>
        </div>
        <div className="mx-5 mb-5 flex gap-3 rounded-card border border-accent/20 bg-accent/[0.05] px-4 py-3">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <p className="text-[12px] leading-relaxed text-ink-muted">
            However these are set, AI output stays labelled as a draft throughout the interface and never closes a finding, approves
            a remediation, or changes a severity on its own.
          </p>
        </div>
      </Panel>

      <div className="flex justify-end">
        <Button variant="primary" onClick={() => push({ tone: 'success', title: 'AI configuration saved' })}>
          Save changes
        </Button>
      </div>
    </>
  );
}

/* ── Notifications ────────────────────────────────────────────────── */

function NotificationsSection(): JSX.Element {
  const EVENTS = [
    { id: 'critical', label: 'New critical finding', detail: 'Raised the moment a critical is confirmed on any asset.' },
    { id: 'scan-complete', label: 'Scan completed', detail: 'Includes the finding delta against the previous scan.' },
    { id: 'scan-failed', label: 'Scan failed', detail: 'Covers timeouts, DNS failures and scanner crashes.' },
    { id: 'approval', label: 'Remediation awaiting approval', detail: 'Sent to approvers with the impact assessment attached.' },
    { id: 'verification', label: 'Verification result', detail: 'Whether the fix held or not.' },
    { id: 'auth', label: 'Failed sign-in attempts', detail: 'Three or more failures against one account.' },
    { id: 'settings', label: 'Security settings changed', detail: 'Always sent to owner-role accounts.' },
  ];

  const [channels, setChannels] = useState<Record<string, { email: boolean; desktop: boolean; webhook: boolean }>>(() =>
    Object.fromEntries(
      EVENTS.map((e) => [
        e.id,
        {
          email: e.id !== 'settings',
          desktop: ['critical', 'approval', 'scan-failed'].includes(e.id),
          webhook: e.id === 'critical',
        },
      ]),
    ),
  );
  const { push } = useToast();

  return (
    <>
      <Panel className="overflow-hidden">
        <PanelHeader title="Events" subtitle="Where each event goes" />
        <TableShell>
          <thead>
            <tr>
              <Th>Event</Th>
              <Th align="center">Email</Th>
              <Th align="center">Desktop</Th>
              <Th align="center">Webhook</Th>
            </tr>
          </thead>
          <tbody>
            {EVENTS.map((event) => (
              <Tr key={event.id}>
                <Td>
                  <span className="block text-[13px] text-ink">{event.label}</span>
                  <span className="block text-[11px] text-ink-dim">{event.detail}</span>
                </Td>
                {(['email', 'desktop', 'webhook'] as const).map((channel) => (
                  <Td key={channel} align="center">
                    <span className="inline-flex justify-center">
                      <Checkbox
                        checked={channels[event.id][channel]}
                        onChange={(next) => setChannels((c) => ({ ...c, [event.id]: { ...c[event.id], [channel]: next } }))}
                        label={<span className="sr-only">{`${event.label} via ${channel}`}</span>}
                      />
                    </span>
                  </Td>
                ))}
              </Tr>
            ))}
          </tbody>
        </TableShell>
      </Panel>

      <Panel>
        <PanelHeader title="Delivery" />
        <div className="grid gap-4 px-5 py-4 sm:grid-cols-2">
          <Field label="Notification email" hint="A distribution list is usually better than an individual.">
            <Input type="email" defaultValue="security-alerts@vista-demo.internal" />
          </Field>
          <Field label="Webhook endpoint" hint="Signed POST with the event payload.">
            <Input defaultValue="https://hooks.vista-demo.internal/security" className="mono text-[12px]" />
          </Field>
        </div>
      </Panel>

      <div className="flex justify-end">
        <Button variant="primary" onClick={() => push({ tone: 'success', title: 'Notification settings saved' })}>
          Save changes
        </Button>
      </div>
    </>
  );
}

/* ── API ──────────────────────────────────────────────────────────── */

function ApiSection(): JSX.Element {
  const [revealed, setRevealed] = useState<string | null>(null);
  const [rotating, setRotating] = useState<ApiKey | null>(null);
  const [revoking, setRevoking] = useState<ApiKey | null>(null);
  const [typed, setTyped] = useState('');
  const { push } = useToast();

  return (
    <>
      <Panel>
        <PanelHeader title="API endpoint" subtitle="Where this console sends its requests" />
        <div className="grid gap-4 px-5 py-4 sm:grid-cols-2">
          <Field label="Base URL">
            <Input defaultValue="https://vista.local/api" className="mono text-[12px]" />
          </Field>
          <Field label="Request timeout (seconds)">
            <Input type="number" defaultValue={30} className="mono" />
          </Field>
        </div>
        <div className="border-t border-hairline/35 px-5 py-4">
          <p className="eyebrow mb-2">Endpoints this console expects</p>
          <div className="mono grid gap-x-8 gap-y-1 text-[11px] text-ink-faint sm:grid-cols-2">
            {[
              '/api/auth',
              '/api/assets',
              '/api/scans',
              '/api/vulnerabilities',
              '/api/ai',
              '/api/remediation',
              '/api/verification',
              '/api/reports',
              '/api/activity',
              '/api/settings',
            ].map((endpoint) => (
              <span key={endpoint}>{endpoint}</span>
            ))}
          </div>
        </div>
      </Panel>

      <Panel className="overflow-hidden">
        <PanelHeader
          title="API keys"
          subtitle="Keys are shown once at creation and stored hashed. The console can never display a full key again."
          actions={
            <Button
              size="sm"
              variant="secondary"
              icon={<Plus className="h-3.5 w-3.5" />}
              onClick={() => push({ tone: 'info', title: 'Create API key', detail: 'The full key is shown once, at creation.' })}
            >
              New key
            </Button>
          }
        />
        <TableShell>
          <thead>
            <tr>
              <Th>Label</Th>
              <Th>Key</Th>
              <Th className="hidden lg:table-cell">Scopes</Th>
              <Th>Status</Th>
              <Th className="hidden xl:table-cell">Last used</Th>
              <Th align="right">Actions</Th>
            </tr>
          </thead>
          <tbody>
            {MOCK_API_KEYS.map((key) => (
              <Tr key={key.id}>
                <Td>
                  <span className="block text-[13px] text-ink">{key.label}</span>
                  <span className="block text-[10px] text-ink-dim">Created {timeAgo(key.createdAt)}</span>
                </Td>
                <Td>
                  <span className="mono inline-flex items-center gap-2 text-[12px] text-ink-muted">
                    {revealed === key.id ? `${key.prefix}••••••••••••••••` : `${key.prefix.slice(0, 8)}••••••••`}
                    <Tooltip content="Only the prefix is ever stored in clear. The secret cannot be recovered." side="top">
                      <button
                        onClick={() => setRevealed(revealed === key.id ? null : key.id)}
                        aria-label="Toggle key prefix"
                        data-cursor="action"
                        className="text-ink-dim transition-colors hover:text-ink"
                      >
                        {revealed === key.id ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                      </button>
                    </Tooltip>
                    <button
                      onClick={() =>
                        push({ tone: 'info', title: 'Prefix copied', detail: 'The secret itself is not available to copy.' })
                      }
                      aria-label="Copy key prefix"
                      data-cursor="action"
                      className="text-ink-dim transition-colors hover:text-ink"
                    >
                      <Copy className="h-3 w-3" />
                    </button>
                  </span>
                </Td>
                <Td className="hidden lg:table-cell">
                  <span className="flex flex-wrap gap-1">
                    {key.scopes.map((scope) => (
                      <Badge key={scope} size="xs" tone="muted">
                        {scope}
                      </Badge>
                    ))}
                  </span>
                </Td>
                <Td>
                  <Badge size="xs" tone={key.status === 'active' ? 'ok' : key.status === 'expiring' ? 'warn' : 'muted'} dot>
                    {key.status === 'expiring' ? `Expires ${timeAgo(key.expiresAt ?? '')}` : key.status}
                  </Badge>
                </Td>
                <Td className="hidden text-[11px] xl:table-cell">{key.lastUsedAt ? timeAgo(key.lastUsedAt) : 'Never'}</Td>
                <Td align="right">
                  <div className="flex items-center justify-end gap-1">
                    <Tooltip content="Rotate" side="left">
                      <button
                        disabled={key.status === 'revoked'}
                        onClick={() => setRotating(key)}
                        aria-label="Rotate key"
                        data-cursor={key.status === 'revoked' ? 'disabled' : 'action'}
                        className="rounded p-1.5 text-ink-faint transition-colors hover:bg-white/[0.06] hover:text-accent disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                    </Tooltip>
                    <Tooltip content="Revoke" side="left">
                      <button
                        disabled={key.status === 'revoked'}
                        onClick={() => setRevoking(key)}
                        aria-label="Revoke key"
                        data-cursor={key.status === 'revoked' ? 'disabled' : 'action'}
                        className="rounded p-1.5 text-ink-faint transition-colors hover:bg-sev-critical/10 hover:text-sev-critical disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </Tooltip>
                  </div>
                </Td>
              </Tr>
            ))}
          </tbody>
        </TableShell>
        <p className="border-t border-hairline/40 px-4 py-2.5 text-[10px] leading-relaxed text-ink-dim">
          No secret is ever rendered in this interface, written to logs, or included in a report. Rotation issues a new secret and
          keeps the old one valid for a 24-hour overlap.
        </p>
      </Panel>

      <ConfirmDialog
        open={Boolean(rotating)}
        onCancel={() => setRotating(null)}
        onConfirm={() => {
          push({
            tone: 'success',
            title: 'Key rotated',
            detail: 'The new secret is shown once. The previous key stays valid for 24 hours.',
          });
          setRotating(null);
        }}
        title="Rotate this API key"
        confirmLabel="Rotate key"
        body={
          <p>
            A new secret is issued for <span className="text-ink">{rotating?.label}</span> and shown once. The current key keeps
            working for 24 hours so integrations can be updated.
          </p>
        }
        checklist={[
          'The new secret is displayed only at rotation — copy it then.',
          'The previous key is revoked automatically after 24 hours.',
          'Rotation is recorded in the audit log.',
        ]}
      />

      <ConfirmDialog
        open={Boolean(revoking)}
        onCancel={() => {
          setRevoking(null);
          setTyped('');
        }}
        onConfirm={() => {
          push({ tone: 'warning', title: 'Key revoked', detail: `${revoking?.label} can no longer authenticate.` });
          setRevoking(null);
          setTyped('');
        }}
        tone="danger"
        title="Revoke this API key"
        confirmLabel="Revoke key"
        typeToConfirm={revoking?.label}
        typed={typed}
        onTypedChange={setTyped}
        body={
          <p>
            Revoking takes effect immediately and cannot be undone. Anything still using{' '}
            <span className="text-ink">{revoking?.label}</span> will start failing authentication on its next request.
          </p>
        }
        checklist={[
          'There is no grace period — revocation is immediate.',
          'Integrations using this key will break until they are issued a new one.',
          'The revocation is recorded in the audit log.',
        ]}
      />
    </>
  );
}

/* ── Security ─────────────────────────────────────────────────────── */

function SecuritySection(): JSX.Element {
  const { session } = useAppState();
  const { push } = useToast();

  return (
    <>
      <Panel>
        <PanelHeader icon={<ShieldCheck className="h-4 w-4" />} title="Authentication" />
        <div className="space-y-4 px-5 py-4">
          <Switch
            checked
            label="Require multi-factor authentication for every account"
            description="Accounts without MFA are prompted to enrol at their next sign-in."
            onChange={() => undefined}
          />
          <Switch
            checked
            label="Require a second approver for high-impact remediation"
            description="High-impact changes need an owner-role approval in addition to the engineer's."
            onChange={() => undefined}
          />
          <Switch
            checked
            label="Require typed confirmation for destructive actions"
            description="Revocation, rollback and deep production scans ask the operator to type the target name."
            onChange={() => undefined}
          />
          <Switch
            checked={false}
            label="Restrict sign-in to known IP ranges"
            description="Sign-in from outside the configured ranges is refused rather than challenged."
            onChange={() => undefined}
          />
        </div>
        <div className="grid gap-4 border-t border-hairline/35 px-5 py-4 sm:grid-cols-2">
          <Field label="Session lifetime (hours)" hint="Sessions end regardless of activity at this limit.">
            <Input type="number" defaultValue={8} className="mono" />
          </Field>
          <Field label="Idle timeout (minutes)">
            <Input type="number" defaultValue={30} className="mono" />
          </Field>
        </div>
      </Panel>

      <Panel>
        <PanelHeader title="This session" dense />
        <dl className="grid gap-x-8 gap-y-2.5 px-5 py-4 text-[12px] sm:grid-cols-2">
          <Row label="Signed in as" value={session?.user.email ?? '—'} />
          <Row label="Role" value={<span className="capitalize">{session?.user.role.replace('-', ' ') ?? '—'}</span>} />
          <Row
            label="MFA"
            value={
              session?.user.mfaEnabled ? (
                <span className="text-state-ok">Verified</span>
              ) : (
                <span className="text-sev-critical">Not enrolled</span>
              )
            }
          />
          <Row label="Session issued" value={absoluteTime(session?.issuedAt ?? null)} />
          <Row label="Session expires" value={absoluteTime(session?.expiresAt ?? null)} />
          <Row label="Transport" value="TLS 1.3 · certificate pinned" />
        </dl>
      </Panel>

      <div className="flex justify-end">
        <Button
          variant="primary"
          onClick={() => push({ tone: 'success', title: 'Security settings saved', detail: 'Change recorded in the audit log.' })}
        >
          Save changes
        </Button>
      </div>
    </>
  );
}

/* ── Audit ────────────────────────────────────────────────────────── */

function AuditSection(): JSX.Element {
  return (
    <>
      <Panel>
        <PanelHeader
          icon={<ScrollText className="h-4 w-4" />}
          title="Audit logging"
          subtitle="What is recorded and where it goes"
        />
        <div className="space-y-4 px-5 py-4">
          <Switch
            checked
            label="Record every scan, finding change and remediation decision"
            description="Cannot be disabled — this is the record the product depends on."
            disabled
            onChange={() => undefined}
          />
          <Switch
            checked
            label="Record authentication events"
            description="Successful and failed sign-ins, sign-outs and session expiry."
            onChange={() => undefined}
          />
          <Switch
            checked
            label="Forward to SIEM"
            description="Signed NDJSON over HTTPS, delivered at least once."
            onChange={() => undefined}
          />
          <Switch
            checked={false}
            label="Include full evidence payloads in forwarded events"
            description="Increases volume substantially. Evidence stays redacted either way."
            onChange={() => undefined}
          />
        </div>
        <div className="grid gap-4 border-t border-hairline/35 px-5 py-4 sm:grid-cols-2">
          <Field label="SIEM endpoint">
            <Input defaultValue="https://siem.vista-demo.internal/ingest/vista" className="mono text-[12px]" />
          </Field>
          <Field label="Local retention (days)" hint="Forwarded copies follow your SIEM's own retention policy.">
            <Input type="number" defaultValue={400} className="mono" />
          </Field>
        </div>
      </Panel>

      <Panel>
        <PanelHeader title="Browse the log" dense />
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <p className="max-w-lg text-[12px] leading-relaxed text-ink-faint">
            The full audit trail, with filters for actor, action, environment and result, lives on the Activity screen. Entries are
            append-only and cannot be edited or deleted from the console.
          </p>
          <LinkButton to="/activity" variant="secondary" size="sm">
            Open activity log
          </LinkButton>
        </div>
      </Panel>
    </>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }): JSX.Element {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="shrink-0 text-ink-dim">{label}</dt>
      <dd className="truncate text-right text-ink-muted">{value}</dd>
    </div>
  );
}
