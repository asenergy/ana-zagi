import { create } from 'zustand';
import type { ContractorProfile, PortfolioItem } from '@/data/mock/types';
import {
  addPortfolioItemApi,
  getMyContractorProfile,
  patchMyContractorProfile,
  patchPortfolioItemApi,
  removePortfolioItemApi,
} from '@/lib/api/contractors';

const DEFAULT_PROFILE: ContractorProfile = {
  headline: '',
  bio: '',
  expertise: [],
  serviceAreas: [],
  yearsExperience: 0,
  portfolioItems: [],
  certifications: [],
};

type State = {
  hydrated: boolean;
  profile: ContractorProfile;
  hydrate: () => Promise<void>;
  updateProfile: (patch: Partial<ContractorProfile>) => Promise<void>;
  addPortfolioItem: (item: Omit<PortfolioItem, 'id'>) => Promise<void>;
  removePortfolioItem: (id: string) => Promise<void>;
  setPortfolioItemImage: (id: string, imageKey: string) => Promise<void>;
};

export function selectProfileCompletion(state: { profile: ContractorProfile }): number {
  return calcCompletion(state.profile);
}

function calcCompletion(p: ContractorProfile): number {
  let score = 0;
  if (p.headline.trim()) score += 15;
  if (p.bio.trim().length > 40) score += 20;
  if (p.expertise.length >= 2) score += 15;
  if (p.serviceAreas.length >= 1) score += 10;
  if (p.yearsExperience > 0) score += 10;
  if (p.portfolioItems.length >= 1) score += 20;
  if (p.certifications.length >= 1) score += 10;
  return Math.min(100, score);
}

export const useContractorProfileStore = create<State>((set, get) => ({
  hydrated: false,
  profile: DEFAULT_PROFILE,

  hydrate: async () => {
    if (get().hydrated) return;
    try {
      const profile = await getMyContractorProfile();
      set({ profile, hydrated: true });
    } catch {
      set({ hydrated: true });
    }
  },

  updateProfile: async (patch) => {
    const { portfolioItems: _ignored, ...rest } = patch;
    void _ignored;
    const next = await patchMyContractorProfile(rest);
    set({ profile: next });
  },

  addPortfolioItem: async (item) => {
    const imageKey = item.imageUri;
    const created = await addPortfolioItemApi({
      title: item.title,
      buildingTypeId: item.buildingTypeId,
      location: item.location,
      year: item.year,
      description: item.description,
      ...(imageKey ? { imageKey } : {}),
    });
    set({
      profile: {
        ...get().profile,
        portfolioItems: [...get().profile.portfolioItems, created],
      },
    });
  },

  removePortfolioItem: async (id) => {
    await removePortfolioItemApi(id);
    set({
      profile: {
        ...get().profile,
        portfolioItems: get().profile.portfolioItems.filter((p) => p.id !== id),
      },
    });
  },

  setPortfolioItemImage: async (id, imageKey) => {
    const updated = await patchPortfolioItemApi(id, { imageKey });
    set({
      profile: {
        ...get().profile,
        portfolioItems: get().profile.portfolioItems.map((p) =>
          p.id === id ? updated : p,
        ),
      },
    });
  },
}));
