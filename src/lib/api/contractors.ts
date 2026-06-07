import { api } from './client';
import type { Contractor, ContractorProfile, PortfolioItem } from '@/data/mock/types';

export async function getMyContractorProfile(): Promise<ContractorProfile> {
  return api<ContractorProfile>('/me/contractor-profile');
}

export async function patchMyContractorProfile(
  patch: Partial<ContractorProfile>,
): Promise<ContractorProfile> {
  const body: Record<string, unknown> = {};
  if (patch.headline !== undefined) body.headline = patch.headline;
  if (patch.bio !== undefined) body.bio = patch.bio;
  if (patch.expertise !== undefined) body.expertise = patch.expertise;
  if (patch.serviceAreas !== undefined) body.serviceAreas = patch.serviceAreas;
  if (patch.yearsExperience !== undefined) body.yearsExperience = patch.yearsExperience;
  if (patch.certifications !== undefined) body.certifications = patch.certifications;
  return api<ContractorProfile>('/me/contractor-profile', { method: 'PATCH', body });
}

export async function addPortfolioItemApi(input: {
  title: string;
  buildingTypeId: string;
  location: string;
  year: string;
  description?: string;
  imageKey?: string;
}): Promise<PortfolioItem> {
  return api<PortfolioItem>('/me/contractor-profile/portfolio', {
    method: 'POST',
    body: input,
  });
}

export async function patchPortfolioItemApi(
  itemId: string,
  patch: Partial<PortfolioItem> & { imageKey?: string },
): Promise<PortfolioItem> {
  const body: Record<string, unknown> = {};
  if (patch.title !== undefined) body.title = patch.title;
  if (patch.buildingTypeId !== undefined) body.buildingTypeId = patch.buildingTypeId;
  if (patch.location !== undefined) body.location = patch.location;
  if (patch.year !== undefined) body.year = patch.year;
  if (patch.description !== undefined) body.description = patch.description;
  if (patch.imageKey !== undefined) body.imageKey = patch.imageKey;
  return api<PortfolioItem>(`/me/contractor-profile/portfolio/${itemId}`, {
    method: 'PATCH',
    body,
  });
}

export async function removePortfolioItemApi(itemId: string): Promise<void> {
  await api<void>(`/me/contractor-profile/portfolio/${itemId}`, { method: 'DELETE' });
}

export async function listContractors(opts: { location?: string; specialty?: string } = {}): Promise<Contractor[]> {
  const params = new URLSearchParams();
  if (opts.location) params.set('location', opts.location);
  if (opts.specialty) params.set('specialty', opts.specialty);
  const qs = params.toString();
  return api<Contractor[]>(`/contractors${qs ? `?${qs}` : ''}`);
}

export type ContractorDetail = ContractorProfile & {
  user: { userId: string; displayName: string; verified: boolean };
};

export async function getContractorDetail(userId: string): Promise<ContractorDetail> {
  return api<ContractorDetail>(`/contractors/${userId}`);
}
