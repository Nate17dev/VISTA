import type { Remediation, RemediationStatus, Verification } from '@/types';
import { MOCK_REMEDIATIONS, MOCK_VERIFICATIONS } from './mock/remediation';
import { ENDPOINTS, resolve } from './http';

let remediations: Remediation[] = [...MOCK_REMEDIATIONS];
let verifications: Verification[] = [...MOCK_VERIFICATIONS];

export const list = () => resolve(ENDPOINTS.remediation.list, () => remediations);
export const get = (id: string) => resolve(ENDPOINTS.remediation.detail(id), () => remediations.find((r) => r.id === id) ?? null);
export const forFinding = (findingId: string): Remediation | undefined => remediations.find((r) => r.findingId === findingId);

const transition = (id: string, status: RemediationStatus, patch: Partial<Remediation> = {}) => {
  remediations = remediations.map((r) => (r.id === id ? { ...r, ...patch, status } : r));
  return remediations.find((r) => r.id === id) ?? null;
};

export const approve = (id: string, approver: string) =>
  resolve(ENDPOINTS.remediation.approve(id), () =>
    transition(id, 'approved', { approvedBy: approver, approvedAt: new Date().toISOString() }),
  );

export const reject = (id: string) => resolve(ENDPOINTS.remediation.reject(id), () => transition(id, 'rejected'));

export const apply = (id: string) =>
  resolve(ENDPOINTS.remediation.apply(id), () => transition(id, 'verification-required', { appliedAt: new Date().toISOString() }));

export const rollback = (id: string) => resolve(ENDPOINTS.remediation.rollback(id), () => transition(id, 'rolled-back'));

export const listVerifications = () => resolve(ENDPOINTS.verification.list, () => verifications);
export const getVerification = (id: string) =>
  resolve(ENDPOINTS.verification.detail(id), () => verifications.find((v) => v.id === id) ?? null);

export const requestVerification = (id: string) =>
  resolve(ENDPOINTS.verification.request, () => {
    verifications = verifications.map((v) =>
      v.id === id
        ? {
            ...v,
            result: 'pending' as const,
            requestedAt: new Date().toISOString(),
            steps: v.steps.map((s) => (s.id === 's4' ? { ...s, state: 'active' as const } : s)),
          }
        : v,
    );
    return verifications.find((v) => v.id === id) ?? null;
  });
