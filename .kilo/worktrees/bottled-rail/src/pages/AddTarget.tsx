import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Save, ScanLine, X, Plus, Info } from 'lucide-react';
import { PageHeader } from '@/layouts/PageHeader';
import {
  Panel,
  PanelHeader,
  Field,
  Input,
  Textarea,
  Select,
  Checkbox,
  Button,
  Badge,
  ConfirmDialog,
  useToast,
} from '@/components/ui';
import { create } from '@/services/assets.service';
import { ENV_LABEL } from '@/utils/severity';
import type { AssetType, Environment } from '@/types';
import { cn } from '@/utils/cn';

const SUGGESTED_TAGS = ['tier-1', 'customer-facing', 'internal', 'pci', 'gdpr', 'api', 'legacy'];

export function AddTarget(): JSX.Element {
  const navigate = useNavigate();
  const { push } = useToast();

  const [name, setName] = useState('');
  const [host, setHost] = useState('');
  const [type, setType] = useState<AssetType>('web-app');
  const [environment, setEnvironment] = useState<Environment>('staging');
  const [owner, setOwner] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagDraft, setTagDraft] = useState('');
  const [authorized, setAuthorized] = useState(false);
  const [reference, setReference] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmScan, setConfirmScan] = useState(false);
  const [saving, setSaving] = useState(false);

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = 'Give the target a name your team will recognise.';
    if (!host.trim()) next.host = 'Enter the hostname, URL or IP address in scope.';
    else if (/^https?:\/\/\s*$/.test(host.trim())) next.host = 'That does not look like a reachable host.';
    if (!authorized) next.authorized = 'Authorization must be confirmed before a target can be registered.';
    if (authorized && !reference.trim()) next.reference = 'Record the change or approval reference that authorizes testing.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const save = async (thenScan: boolean): Promise<void> => {
    if (!validate()) return;
    setSaving(true);
    const { data } = await create({ name, host, type, environment, description, tags, owner, authorized });
    setSaving(false);
    push({ tone: 'success', title: 'Target registered', detail: `${data.name} added to the authorized inventory.` });
    navigate(thenScan ? `/scans/configure?asset=${data.id}` : '/targets');
  };

  const addTag = (value: string): void => {
    const clean = value.trim().toLowerCase().replace(/\s+/g, '-');
    if (!clean || tags.includes(clean)) return;
    setTags((current) => [...current, clean]);
    setTagDraft('');
  };

  return (
    <div>
      <PageHeader
        stage="discover"
        crumbs={[{ label: 'Targets & Assets', to: '/targets' }, { label: 'Add Target' }]}
        title="Add target"
        description="Register an asset for authorized security testing. VISTA will not queue a scan against a target until authorization is recorded here."
      />

      <div className="mx-auto max-w-[1080px] p-4 md:p-6">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_320px]">
          <div className="space-y-4">
            <Panel>
              <PanelHeader title="Target identity" subtitle="What this asset is and where it lives" />
              <div className="space-y-4 px-5 py-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Target name" required htmlFor="name" error={errors.name}>
                    <Input
                      id="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Payments Web Portal"
                      invalid={Boolean(errors.name)}
                    />
                  </Field>
                  <Field label="Owner" htmlFor="owner" hint="The team accountable for remediating findings.">
                    <Input id="owner" value={owner} onChange={(e) => setOwner(e.target.value)} placeholder="Payments Platform" />
                  </Field>
                </div>

                <Field
                  label="Target URL / host"
                  required
                  htmlFor="host"
                  error={errors.host}
                  hint="Hostname, full URL, IP address or cloud resource identifier. Scope is limited to exactly what you enter."
                >
                  <Input
                    id="host"
                    value={host}
                    onChange={(e) => setHost(e.target.value)}
                    placeholder="payments.example.internal"
                    invalid={Boolean(errors.host)}
                    className="mono"
                  />
                </Field>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Asset type" htmlFor="type">
                    <Select id="type" value={type} onChange={(e) => setType(e.target.value as AssetType)}>
                      <option value="web-app">Web Application</option>
                      <option value="api">API</option>
                      <option value="domain">Domain</option>
                      <option value="ip">IP Address</option>
                      <option value="cloud">Cloud Asset</option>
                    </Select>
                  </Field>
                  <Field label="Environment" htmlFor="environment" hint="Environment drives scan intensity and approval rules.">
                    <Select id="environment" value={environment} onChange={(e) => setEnvironment(e.target.value as Environment)}>
                      <option value="production">Production</option>
                      <option value="staging">Staging</option>
                      <option value="lab">Lab</option>
                    </Select>
                  </Field>
                </div>

                <Field
                  label="Description"
                  htmlFor="description"
                  hint="What the asset does, and anything a tester should know before scanning it."
                >
                  <Textarea
                    id="description"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Customer-facing payment portal. Avoid scanning during the 09:00–11:00 settlement window."
                  />
                </Field>

                <Field label="Tags" hint="Used for filtering, reporting scope and compliance grouping.">
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-1.5">
                      {tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1 rounded border border-accent/25 bg-accent/[0.08] px-2 py-0.5 text-[11px] text-accent"
                        >
                          {tag}
                          <button
                            onClick={() => setTags((current) => current.filter((t) => t !== tag))}
                            aria-label={`Remove ${tag}`}
                            data-cursor="action"
                            className="opacity-70 hover:opacity-100"
                          >
                            <X className="h-2.5 w-2.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Input
                        value={tagDraft}
                        onChange={(e) => setTagDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addTag(tagDraft);
                          }
                        }}
                        placeholder="Add a tag and press Enter"
                      />
                      <Button variant="quiet" icon={<Plus className="h-3.5 w-3.5" />} onClick={() => addTag(tagDraft)}>
                        Add
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {SUGGESTED_TAGS.filter((t) => !tags.includes(t)).map((tag) => (
                        <button
                          key={tag}
                          onClick={() => addTag(tag)}
                          data-cursor="action"
                          className="rounded border border-hairline/50 px-1.5 py-0.5 text-[10px] text-ink-dim transition-colors hover:border-accent/30 hover:text-accent"
                        >
                          + {tag}
                        </button>
                      ))}
                    </div>
                  </div>
                </Field>
              </div>
            </Panel>

            {/* Authorization gate */}
            <Panel className={cn('overflow-hidden transition-colors', authorized ? 'border-state-ok/30' : 'border-sev-medium/30')}>
              <PanelHeader
                icon={<ShieldCheck className="h-4 w-4" />}
                title="Authorization"
                subtitle="Required. Security testing without the asset owner's permission is unlawful in most jurisdictions."
              />
              <div className="space-y-4 px-5 py-4">
                <Checkbox
                  checked={authorized}
                  onChange={setAuthorized}
                  label="I confirm this asset is authorized for security testing."
                  description="I have written permission from the asset owner, the scope below matches that permission, and I am acting within it."
                />
                {errors.authorized ? <p className="text-xs text-sev-critical">{errors.authorized}</p> : null}

                <div className={cn('transition-opacity', authorized ? 'opacity-100' : 'pointer-events-none opacity-40')}>
                  <Field
                    label="Authorization reference"
                    required
                    htmlFor="reference"
                    error={errors.reference}
                    hint="Change record, engagement letter, or ticket that evidences the permission. Stored with the asset and included in every report."
                  >
                    <Input
                      id="reference"
                      value={reference}
                      onChange={(e) => setReference(e.target.value)}
                      placeholder="CR-4471 / PT-2026-014"
                      className="mono"
                      invalid={Boolean(errors.reference)}
                    />
                  </Field>
                </div>

                <div className="flex gap-2.5 rounded-card border border-hairline/50 bg-white/[0.02] px-3 py-2.5">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-faint" />
                  <p className="text-[11px] leading-relaxed text-ink-faint">
                    Registration is recorded in the audit log with your account, this timestamp and the reference above. An
                    owner-role user can revoke authorization at any time, which immediately blocks further scanning of the asset.
                  </p>
                </div>
              </div>
            </Panel>

            <div className="flex flex-wrap items-center justify-end gap-2">
              <Button variant="ghost" onClick={() => navigate('/targets')}>
                Cancel
              </Button>
              <Button variant="secondary" icon={<Save className="h-3.5 w-3.5" />} loading={saving} onClick={() => void save(false)}>
                Save target
              </Button>
              <Button
                variant="primary"
                icon={<ScanLine className="h-3.5 w-3.5" />}
                onClick={() => {
                  if (validate()) setConfirmScan(true);
                }}
              >
                Save &amp; start scan
              </Button>
            </div>
          </div>

          {/* Live summary */}
          <aside className="space-y-4">
            <Panel accent className="sticky top-4">
              <PanelHeader title="Summary" subtitle="What will be registered" dense />
              <dl className="space-y-3 px-4 py-4 text-[12px]">
                <Row label="Name" value={name || <span className="text-ink-dim">Not set</span>} />
                <Row
                  label="Host"
                  value={host ? <span className="mono break-all">{host}</span> : <span className="text-ink-dim">Not set</span>}
                />
                <Row label="Type" value={type.replace('-', ' ')} />
                <Row
                  label="Environment"
                  value={
                    <Badge size="xs" tone={environment === 'production' ? 'bad' : environment === 'staging' ? 'warn' : 'accent'}>
                      {ENV_LABEL[environment]}
                    </Badge>
                  }
                />
                <Row label="Owner" value={owner || <span className="text-ink-dim">Unassigned</span>} />
                <Row
                  label="Authorization"
                  value={
                    authorized ? (
                      <Badge size="xs" tone="ok" dot>
                        Confirmed
                      </Badge>
                    ) : (
                      <Badge size="xs" tone="warn" dot>
                        Required
                      </Badge>
                    )
                  }
                />
                <Row label="Tags" value={tags.length ? tags.join(', ') : <span className="text-ink-dim">None</span>} />
              </dl>
              <div className="border-t border-hairline/40 px-4 py-3">
                <p className="text-[11px] leading-relaxed text-ink-faint">
                  Until authorization is confirmed the asset is registered as <span className="text-ink">unverified</span> and every
                  scan action against it stays disabled.
                </p>
              </div>
            </Panel>
          </aside>
        </div>
      </div>

      <ConfirmDialog
        open={confirmScan}
        onCancel={() => setConfirmScan(false)}
        onConfirm={() => {
          setConfirmScan(false);
          void save(true);
        }}
        title="Register and scan this target"
        confirmLabel="Register & continue"
        body={
          <>
            <p>
              VISTA will register <span className="text-ink">{name || 'this target'}</span> and open scan configuration for{' '}
              <span className="mono text-ink">{host}</span>.
            </p>
            <p className="mt-2">Nothing is sent to the target until you confirm again on the scan configuration screen.</p>
          </>
        }
        checklist={[
          `Authorization reference ${reference || '—'} covers this exact host.`,
          `Environment is set to ${ENV_LABEL[environment]}, which determines scan intensity.`,
          'This registration is attributed to your account in the audit log.',
        ]}
      />
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }): JSX.Element {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="shrink-0 text-ink-dim">{label}</dt>
      <dd className="min-w-0 text-right text-ink-muted">{value}</dd>
    </div>
  );
}
