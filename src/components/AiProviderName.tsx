import { useAiConfig } from '@/app/data';

/** The default provider, shown while the configuration loads or when there is no backend (demo workspace). */
const DEFAULT_LABEL = 'NVIDIA NIM';

/** The configured AI provider's display name, e.g. "NVIDIA NIM", "OpenAI" or "Local model server". */
export function useAiProviderLabel(): string {
  const config = useAiConfig().data;
  return config?.providers?.find((p) => p.id === config.provider)?.label ?? DEFAULT_LABEL;
}

export function AiProviderName(): JSX.Element {
  return <>{useAiProviderLabel()}</>;
}

/** AI can run: enabled, and a key is present unless the provider (a local model server) needs none. */
export const aiConfigured = (c: { settings: { enabled: boolean }; key: { configured: boolean; required?: boolean } }): boolean =>
  c.settings.enabled && (c.key.configured || c.key.required === false);
