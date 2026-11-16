import type { Asset } from '@/types';
import { MOCK_ASSETS } from './mock/assets';
import { ENDPOINTS, resolve } from './http';

let assets: Asset[] = [...MOCK_ASSETS];

export const list = () => resolve(ENDPOINTS.assets.list, () => assets);

export const get = (id: string) => resolve(ENDPOINTS.assets.detail(id), () => assets.find((a) => a.id === id) ?? null);

export interface NewAssetInput {
  name: string;
  host: string;
  type: Asset['type'];
  environment: Asset['environment'];
  description: string;
  tags: string[];
  owner: string;
  authorized: boolean;
}

export const create = (input: NewAssetInput) =>
  resolve(ENDPOINTS.assets.create, () => {
    const asset: Asset = {
      id: `ast-${String(assets.length + 1).padStart(3, '0')}`,
      name: input.name,
      host: input.host,
      type: input.type,
      environment: input.environment,
      status: input.authorized ? 'active' : 'unverified',
      riskScore: 0,
      owner: input.owner || 'Unassigned',
      tags: input.tags,
      description: input.description,
      authorized: input.authorized,
      authorizedBy: input.authorized ? 'Nate A. (self-attested)' : undefined,
      authorizedAt: input.authorized ? new Date().toISOString() : undefined,
      createdAt: new Date().toISOString(),
      lastScanAt: null,
      findingCounts: { critical: 0, high: 0, medium: 0, low: 0, info: 0 },
      ports: [],
      technologies: [],
      riskTrend: [],
    };
    assets = [asset, ...assets];
    return asset;
  });

export const reset = (): void => {
  assets = [...MOCK_ASSETS];
};
