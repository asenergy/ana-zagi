import { create } from 'zustand';
import { getJSON, setJSON } from '@/lib/storage';
import { LEGAL_VERSION } from '@/data/legal';

/**
 * Device-level legal-consent flag.
 *
 * Stored under its own key (NOT the auth key) so consent survives sign-out — it
 * reflects the person/device, not a session. Consent counts only when the
 * stored version matches the current LEGAL_VERSION, so a material update to the
 * documents re-prompts the user (Privacy Policy §10 / Terms §11).
 */
const STORAGE_KEY = 'ana-zagi-legal';

type Persisted = {
  acceptedVersion: string;
};

type LegalState = {
  hydrated: boolean;
  accepted: boolean;
  acceptedVersion: string;
  hydrate: () => Promise<void>;
  accept: () => Promise<void>;
};

export const useLegalStore = create<LegalState>((set, get) => ({
  hydrated: false,
  accepted: false,
  acceptedVersion: '',
  hydrate: async () => {
    if (get().hydrated) return;
    const saved = await getJSON<Persisted>(STORAGE_KEY);
    const acceptedVersion = saved?.acceptedVersion ?? '';
    set({
      hydrated: true,
      acceptedVersion,
      accepted: acceptedVersion === LEGAL_VERSION,
    });
  },
  accept: async () => {
    await setJSON<Persisted>(STORAGE_KEY, { acceptedVersion: LEGAL_VERSION });
    set({ accepted: true, acceptedVersion: LEGAL_VERSION });
  },
}));
