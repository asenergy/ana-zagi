import { create } from 'zustand';
import { getJSON, setJSON } from '@/lib/storage';
import {
  DEFAULT_COUNTRY_CODE,
  formatPhone,
  getCountryByCode,
  normalizeNational,
} from '@/data/countries';
import type { UserRole } from '@/data/mock/types';

const STORAGE_KEY = 'ana-zagi-auth';

function createUserId(): string {
  return `u-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

type AuthState = {
  hydrated: boolean;
  userId: string;
  profileComplete: boolean;
  phone: string;
  phoneCountryCode: string;
  phoneNational: string;
  businessName: string;
  role: UserRole | null;
  displayName: string;
  hydrate: () => Promise<void>;
  completeProfile: (data: {
    phoneCountryCode: string;
    phoneNational: string;
    businessName?: string;
    role: UserRole;
  }) => Promise<void>;
  updateProfile: (data: {
    phoneCountryCode: string;
    phoneNational: string;
    businessName?: string;
  }) => Promise<void>;
  skipProfile: () => Promise<void>;
  signOut: () => Promise<void>;
};

const defaultDial = getCountryByCode(DEFAULT_COUNTRY_CODE)?.dialCode ?? '+234';

export const useAuthStore = create<AuthState>((set, get) => ({
  hydrated: false,
  userId: '',
  profileComplete: false,
  phone: '',
  phoneCountryCode: defaultDial,
  phoneNational: '',
  businessName: '',
  role: null,
  displayName: 'Guest',
  hydrate: async () => {
    if (get().hydrated) return;
    const saved = await getJSON<{
      userId?: string;
      profileComplete: boolean;
      phone: string;
      phoneCountryCode?: string;
      phoneNational?: string;
      businessName: string;
      role: UserRole | null;
      displayName: string;
    }>(STORAGE_KEY);
    if (saved) {
      const profileComplete = saved.profileComplete && saved.phone.trim().length > 0;
      const phoneCountryCode = saved.phoneCountryCode ?? defaultDial;
      const phoneNational = saved.phoneNational ?? '';
      set({
        ...saved,
        userId: saved.userId ?? createUserId(),
        phoneCountryCode,
        phoneNational,
        profileComplete,
        hydrated: true,
      });
    } else {
      set({ hydrated: true, userId: createUserId() });
    }
  },
  completeProfile: async ({ phoneCountryCode, phoneNational, businessName = '', role }) => {
    const national = normalizeNational(phoneNational);
    const phone = formatPhone(phoneCountryCode, national);
    const displayName =
      businessName || (role === 'admin' ? 'Admin' : role === 'contractor' ? 'Contractor' : 'Client');
    const userId = get().userId || createUserId();
    const next = {
      userId,
      profileComplete: true,
      phone,
      phoneCountryCode,
      phoneNational: national,
      businessName,
      role,
      displayName,
    };
    await setJSON(STORAGE_KEY, next);
    set(next);
  },
  updateProfile: async ({ phoneCountryCode, phoneNational, businessName }) => {
    const national = normalizeNational(phoneNational);
    const phone = formatPhone(phoneCountryCode, national);
    const role = get().role;
    const displayName =
      businessName?.trim() ||
      get().displayName ||
      (role === 'admin' ? 'Admin' : role === 'contractor' ? 'Contractor' : 'Client');
    const next = {
      userId: get().userId,
      profileComplete: true,
      phone,
      phoneCountryCode,
      phoneNational: national,
      businessName: businessName ?? get().businessName,
      role: get().role,
      displayName,
    };
    await setJSON(STORAGE_KEY, next);
    set(next);
  },
  skipProfile: async () => {
    set({
      profileComplete: true,
      phone: '',
      phoneCountryCode: defaultDial,
      phoneNational: '',
      businessName: '',
      role: 'client',
      displayName: 'Guest',
    });
  },
  signOut: async () => {
    const userId = get().userId || createUserId();
    await setJSON(STORAGE_KEY, {
      userId,
      profileComplete: false,
      phone: '',
      phoneCountryCode: defaultDial,
      phoneNational: '',
      businessName: '',
      role: null,
      displayName: 'Guest',
    });
    set({
      profileComplete: false,
      phone: '',
      phoneCountryCode: defaultDial,
      phoneNational: '',
      businessName: '',
      role: null,
      displayName: 'Guest',
    });
  },
}));
