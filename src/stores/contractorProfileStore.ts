import { create } from 'zustand';
import type { ContractorProfile, PortfolioItem } from '@/data/mock/types';
import { getJSON, setJSON } from '@/lib/storage';

const STORAGE_KEY = 'ana-zagi-contractor-profile';

const DEFAULT_PROFILE: ContractorProfile = {
  headline: 'Structural & Civil Engineering',
  bio: 'Experienced contractor delivering residential and commercial projects across Nigeria with a focus on quality, safety, and on-time delivery.',
  expertise: ['RCC', 'Finishing', 'Project Management', 'BOQ'],
  serviceAreas: ['Lagos', 'Abuja', 'Port Harcourt'],
  yearsExperience: 12,
  portfolioItems: [
    {
      id: 'pi-1',
      title: 'Luxury Villa - Asokoro',
      buildingTypeId: 'residential:bungalow',
      location: 'Abuja',
      year: '2025',
      description: 'Full structural build and finishing for a 5-room double-storey bungalow.',
    },
    {
      id: 'pi-2',
      title: 'Commercial Plaza - VI',
      buildingTypeId: 'commercial:plaza',
      location: 'Lagos',
      year: '2024',
      description: 'Three-floor retail plaza with underground parking.',
    },
    {
      id: 'pi-3',
      title: 'Estate Development - Lekki',
      buildingTypeId: 'residential:terrace',
      location: 'Lagos',
      year: '2024',
      description: '8-unit terrace block within a gated estate.',
    },
  ],
  certifications: [
    { name: 'COREN Registered Engineer', issuer: 'COREN', year: '2018' },
    { name: 'Site Safety Management', issuer: 'NISafety', year: '2022' },
  ],
};

type State = {
  hydrated: boolean;
  profile: ContractorProfile;
  hydrate: () => Promise<void>;
  updateProfile: (patch: Partial<ContractorProfile>) => Promise<void>;
  addPortfolioItem: (item: Omit<PortfolioItem, 'id'>) => Promise<void>;
  removePortfolioItem: (id: string) => Promise<void>;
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
    const saved = await getJSON<ContractorProfile>(STORAGE_KEY);
    set({ profile: saved ?? DEFAULT_PROFILE, hydrated: true });
  },

  updateProfile: async (patch) => {
    const profile = { ...get().profile, ...patch };
    await setJSON(STORAGE_KEY, profile);
    set({ profile });
  },

  addPortfolioItem: async (item) => {
    const profile = {
      ...get().profile,
      portfolioItems: [
        ...get().profile.portfolioItems,
        { ...item, id: `pi-${Date.now()}` },
      ],
    };
    await setJSON(STORAGE_KEY, profile);
    set({ profile });
  },

  removePortfolioItem: async (id) => {
    const profile = {
      ...get().profile,
      portfolioItems: get().profile.portfolioItems.filter((p) => p.id !== id),
    };
    await setJSON(STORAGE_KEY, profile);
    set({ profile });
  },

}));
