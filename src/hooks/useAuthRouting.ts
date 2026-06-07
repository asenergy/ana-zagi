import { useEffect, useRef } from 'react';
import type { Href } from 'expo-router';
import { usePathname, useRouter } from 'expo-router';
import { useAuthStore } from '@/stores/authStore';
import { useLegalStore } from '@/stores/legalStore';
import { homeForRole } from '@/lib/navigation';

const AUTH_PATH = '/(auth)/complete-profile' as Href;
const LEGAL_PATH = '/(auth)/legal-consent' as Href;

/**
 * Single auth gate — redirects from boot `/` to legal consent, onboarding, or
 * role home. Legal consent comes first and must be accepted before anything else.
 */
export function useAuthRouting() {
  const router = useRouter();
  const pathname = usePathname();
  const hydrated = useAuthStore((s) => s.hydrated);
  const profileComplete = useAuthStore((s) => s.profileComplete);
  const role = useAuthStore((s) => s.role);
  const legalHydrated = useLegalStore((s) => s.hydrated);
  const legalAccepted = useLegalStore((s) => s.accepted);
  const lastTarget = useRef<Href | null>(null);

  useEffect(() => {
    if (!hydrated || !legalHydrated) return;

    const onLegalScreen = pathname.includes('legal-consent');
    const onAuthScreen = pathname.includes('complete-profile');
    const onBootScreen = pathname === '/' || pathname === '';
    let target: Href | null = null;

    if (!legalAccepted) {
      if (!onLegalScreen) target = LEGAL_PATH;
    } else if (!profileComplete) {
      if (!onAuthScreen) target = AUTH_PATH;
    } else if (onAuthScreen || onBootScreen || onLegalScreen) {
      target = homeForRole(role);
    }

    if (target && lastTarget.current !== target) {
      lastTarget.current = target;
      router.replace(target);
      return;
    }

    if (!target) {
      lastTarget.current = null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, legalHydrated, legalAccepted, profileComplete, role, pathname]);
}
