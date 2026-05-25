import type { Href } from 'expo-router';
import type { UserRole } from '@/data/mock/types';

export function homeForRole(role: UserRole | null): Href {
  if (role === 'admin') return '/(tabs)/admin';
  if (role === 'contractor') return '/(tabs)/contractor';
  return '/(tabs)/home';
}
