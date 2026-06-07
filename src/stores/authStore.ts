import { create } from 'zustand';
import { getJSON, setJSON } from '@/lib/storage';
import {
  DEFAULT_COUNTRY_CODE,
  formatPhone,
  getCountryByCode,
  normalizeNational,
} from '@/data/countries';
import type { UserRole } from '@/data/mock/types';
import {
  getMe,
  patchMe,
  requestOtp as apiRequestOtp,
  verifyOtp as apiVerifyOtp,
  type ApiUser,
} from '@/lib/api/auth';
import { setTokenGetter } from '@/lib/api/client';
import { connectSocket, disconnectSocket } from '@/lib/api/socket';

const STORAGE_KEY = 'ana-zagi-auth';
const DEV_BYPASS_CODE = '123456';

type Persisted = {
  token: string;
  userId: string;
  profileComplete: boolean;
  phone: string;
  phoneCountryCode: string;
  phoneNational: string;
  businessName: string;
  role: UserRole | null;
  displayName: string;
};

type AuthState = {
  hydrated: boolean;
  token: string;
  userId: string;
  profileComplete: boolean;
  phone: string;
  phoneCountryCode: string;
  phoneNational: string;
  businessName: string;
  role: UserRole | null;
  displayName: string;
  hydrate: () => Promise<void>;
  requestOtp: (phoneCountryCode: string, phoneNational: string) => Promise<void>;
  verifyOtp: (
    phoneCountryCode: string,
    phoneNational: string,
    code: string,
  ) => Promise<void>;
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

function emptyState(): Omit<Persisted, 'token'> & { token: string } {
  return {
    token: '',
    userId: '',
    profileComplete: false,
    phone: '',
    phoneCountryCode: defaultDial,
    phoneNational: '',
    businessName: '',
    role: null,
    displayName: 'Guest',
  };
}

function fromApiUser(user: ApiUser, token: string): Persisted {
  return {
    token,
    userId: user.userId,
    profileComplete: user.profileComplete,
    phone: user.phone,
    phoneCountryCode: user.phoneCountryCode,
    phoneNational: user.phoneNational,
    businessName: user.businessName ?? '',
    role: user.role,
    displayName: user.displayName || 'Guest',
  };
}

async function persist(next: Persisted): Promise<void> {
  await setJSON(STORAGE_KEY, next);
}

let tokenRef = '';
setTokenGetter(() => tokenRef);

export const useAuthStore = create<AuthState>((set, get) => ({
  hydrated: false,
  ...emptyState(),
  hydrate: async () => {
    if (get().hydrated) return;
    const saved = await getJSON<Persisted>(STORAGE_KEY);
    if (!saved || !saved.token) {
      set({ hydrated: true, ...emptyState() });
      return;
    }
    tokenRef = saved.token;
    set({ ...saved, hydrated: true });
    connectSocket(saved.token);
    try {
      const fresh = await getMe();
      const next = fromApiUser(fresh, saved.token);
      await persist(next);
      set(next);
    } catch {
      // token rejected — wipe local auth
      tokenRef = '';
      disconnectSocket();
      await persist({ ...emptyState() } as Persisted);
      set({ ...emptyState() });
    }
  },
  requestOtp: async (phoneCountryCode, phoneNational) => {
    await apiRequestOtp(phoneCountryCode, normalizeNational(phoneNational));
  },
  verifyOtp: async (phoneCountryCode, phoneNational, code) => {
    const national = normalizeNational(phoneNational);
    const { token, user } = await apiVerifyOtp(phoneCountryCode, national, code);
    tokenRef = token;
    connectSocket(token);
    const next = fromApiUser(user, token);
    await persist(next);
    set(next);
  },
  completeProfile: async ({ phoneCountryCode, phoneNational, businessName = '', role }) => {
    const national = normalizeNational(phoneNational);
    await apiRequestOtp(phoneCountryCode, national);
    const { token, user } = await apiVerifyOtp(phoneCountryCode, national, DEV_BYPASS_CODE);
    tokenRef = token;
    connectSocket(token);
    const displayName =
      businessName.trim() ||
      (role === 'admin' ? 'Admin' : role === 'contractor' ? 'Contractor' : 'Client');
    const patched = await patchMe({
      businessName,
      displayName,
      role,
      profileComplete: true,
    });
    const next = fromApiUser(patched, token);
    next.phone = formatPhone(phoneCountryCode, national);
    next.phoneCountryCode = phoneCountryCode;
    next.phoneNational = national;
    await persist(next);
    set(next);
  },
  updateProfile: async ({ phoneCountryCode, phoneNational, businessName }) => {
    const national = normalizeNational(phoneNational);
    const phoneChanged =
      get().phoneCountryCode !== phoneCountryCode || get().phoneNational !== national;
    let token = get().token;
    let user: ApiUser;
    if (phoneChanged) {
      await apiRequestOtp(phoneCountryCode, national);
      const verified = await apiVerifyOtp(phoneCountryCode, national, DEV_BYPASS_CODE);
      token = verified.token;
      tokenRef = token;
      connectSocket(token);
      user = verified.user;
    } else {
      user = await getMe();
    }
    const patched = await patchMe({
      businessName,
      displayName: businessName?.trim() || user.displayName,
      profileComplete: true,
    });
    const next = fromApiUser(patched, token);
    next.phone = formatPhone(phoneCountryCode, national);
    next.phoneCountryCode = phoneCountryCode;
    next.phoneNational = national;
    await persist(next);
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
    tokenRef = '';
    disconnectSocket();
    await persist({ ...emptyState() } as Persisted);
    set({ ...emptyState() });
  },
}));
