import { MOCK_FINDINGS } from '@/services/mock/findings';
import { MOCK_ASSETS } from '@/services/mock/assets';
import { MOCK_SCANS } from '@/services/mock/scans';
import { MOCK_REMEDIATIONS } from '@/services/mock/remediation';
import type { AssistantContext } from '@/services/ai.service';

/**
 * What the robot knows about where you are.
 *
 * The assistant is mounted in the shell, above the router outlet, so it reads
 * the path itself rather than route params. `subject` is what "explain this"
 * resolves to; `follow` is the small bias that makes the robot drift toward
 * whatever part of the screen the work is happening in.
 */
export interface ScreenContext extends AssistantContext {
  /** Pixels away from home. Kept small — it must never read as chasing. */
  follow: { dx: number; dy: number };
  /** The robot is livelier on its own screen. */
  attentive: boolean;
}

const HOME = { dx: 0, dy: 0 };

export function screenContextFor(pathname: string): ScreenContext {
  const seg = pathname.split('/').filter(Boolean);
  const [head, id] = seg;

  switch (head) {
    case 'vulnerabilities': {
      const finding = id ? MOCK_FINDINGS.find((f) => f.id === id) : undefined;
      return finding
        ? {
            label: `${finding.reference} · ${finding.title}`,
            subject: `${finding.reference}, "${finding.title}"`,
            follow: { dx: -18, dy: -70 },
            attentive: false,
          }
        : { label: 'Vulnerabilities', subject: 'the highest-severity open finding', follow: HOME, attentive: false };
    }

    case 'assets':
    case 'targets': {
      const asset = id ? MOCK_ASSETS.find((a) => a.id === id) : undefined;
      return asset
        ? {
            label: `Asset · ${asset.name}`,
            subject: `the asset ${asset.name} (${asset.host})`,
            follow: { dx: -14, dy: -56 },
            attentive: false,
          }
        : { label: head === 'targets' ? 'Targets & Assets' : 'Asset inventory', subject: null, follow: HOME, attentive: false };
    }

    case 'scans': {
      const scan = id && id !== 'configure' ? MOCK_SCANS.find((s) => s.id === id) : undefined;
      if (scan) {
        return {
          label: `Scan ${scan.reference}`,
          subject: `scan ${scan.reference} against ${scan.assetName}`,
          // Drifts toward the live terminal without ever covering it.
          follow: { dx: -30, dy: -96 },
          attentive: scan.status === 'running',
        };
      }
      return { label: 'Scans', subject: null, follow: HOME, attentive: false };
    }

    case 'remediation': {
      const rem = id ? MOCK_REMEDIATIONS.find((r) => r.id === id) : undefined;
      return rem
        ? {
            label: `Remediation ${rem.id.toUpperCase()}`,
            subject: `the remediation for "${rem.findingTitle}"`,
            follow: { dx: -16, dy: -64 },
            attentive: false,
          }
        : { label: 'Remediation Center', subject: null, follow: HOME, attentive: false };
    }

    case 'ai':
      // Its own screen: closer in, and visibly more awake.
      return { label: 'VISTA Intelligence', subject: null, follow: { dx: -26, dy: -132 }, attentive: true };

    case 'reports':
      return { label: 'Reports', subject: null, follow: { dx: -20, dy: -84 }, attentive: false };

    case 'verification':
      return { label: 'Verification', subject: null, follow: { dx: -14, dy: -60 }, attentive: false };

    case 'activity':
      return { label: 'Activity & audit log', subject: null, follow: HOME, attentive: false };

    case 'settings':
      return { label: 'Settings', subject: null, follow: HOME, attentive: false };

    default:
      return { label: 'Dashboard', subject: null, follow: HOME, attentive: false };
  }
}
