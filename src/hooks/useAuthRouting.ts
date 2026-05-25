import { useEffect, useRef } from 'react';
import type { Href } from 'expo-router';
import { usePathname, useRouter } from 'expo-router';
import { useAuthStore } from '@/stores/authStore';
import { homeForRole } from '@/lib/navigation';

const AUTH_PATH = '/(auth)/complete-profile' as Href;

/**
 * Single auth gate — redirects from boot `/` to onboarding or role home.
 */
export function useAuthRouting() {
  const router = useRouter();
  const pathname = usePathname();
  const hydrated = useAuthStore((s) => s.hydrated);
  const profileComplete = useAuthStore((s) => s.profileComplete);
  const role = useAuthStore((s) => s.role);
  const lastTarget = useRef<Href | null>(null);

  useEffect(() => {
    if (!hydrated) return;

    const onAuthScreen = pathname.includes('complete-profile');
    const onBootScreen = pathname === '/' || pathname === '';
    let target: Href | null = null;

    if (!profileComplete) {
      if (!onAuthScreen) target = AUTH_PATH;
    } else if (onAuthScreen || onBootScreen) {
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
  }, [hydrated, profileComplete, role, pathname]);
}
