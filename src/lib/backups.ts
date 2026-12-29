import { timeAgo } from './format';
import type { Backup, BackupState } from './types';

export const BACKUP_KIND: Record<Backup['kind'], string> = {
  backup: 'Made by you',
  auto: 'Automatic',
  'before-restore': 'Before a restore',
};

export const MIN_PASSWORD = 10;

/** Why the two entries cannot be used as a password yet; null when they can. */
export function passwordProblem(first: string, second: string): string | null {
  if (first.length < MIN_PASSWORD || !first.trim()) return `Use at least ${MIN_PASSWORD} characters`;
  return first === second ? null : 'The two entries are different';
}

const OLD_DAYS = 7;

/** One line on whether there is a recent copy to fall back on, from the files that are really in the folder. */
export function backupHealth(b: Pick<BackupState, 'available' | 'folder' | 'error' | 'backups' | 'auto'>, now = Date.now()): { ok: boolean; text: string } {
  if (!b.available) return { ok: false, text: 'The backup folder cannot be reached. Connect the drive, or choose another folder.' };
  if (b.error) return { ok: false, text: `Last problem: ${b.error}.` };
  const newest = b.backups.find((x) => x.this_computer);
  if (!newest) return { ok: false, text: b.auto ? 'No backup yet. The first one is made about a minute after VISTA starts.' : 'No backup yet, and daily backups are off.' };
  const old = now - Date.parse(newest.created_at) > OLD_DAYS * 86_400_000;
  return { ok: !old, text: `Last backup ${timeAgo(newest.created_at)}.${old ? ' That is more than a week old.' : ''}` };
}
