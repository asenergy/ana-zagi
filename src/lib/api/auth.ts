import { api } from './client';
import type { UserRole } from '@/data/mock/types';

export type ApiUser = {
  userId: string;
  phone: string;
  phoneCountryCode: string;
  phoneNational: string;
  businessName: string;
  role: UserRole | null;
  displayName: string;
  profileComplete: boolean;
  verifiedAt: string | null;
};

export type VerifyResponse = { token: string; user: ApiUser };

export async function requestOtp(phoneCountryCode: string, phoneNational: string): Promise<void> {
  await api<void>('/auth/otp/start', {
    method: 'POST',
    auth: false,
    body: { phoneCountryCode, phoneNational },
  });
}

export async function verifyOtp(
  phoneCountryCode: string,
  phoneNational: string,
  code: string,
): Promise<VerifyResponse> {
  return api<VerifyResponse>('/auth/otp/verify', {
    method: 'POST',
    auth: false,
    body: { phoneCountryCode, phoneNational, code },
  });
}

export async function getMe(): Promise<ApiUser> {
  return api<ApiUser>('/auth/me');
}

export async function patchMe(input: {
  businessName?: string;
  displayName?: string;
  role?: UserRole;
  profileComplete?: boolean;
}): Promise<ApiUser> {
  return api<ApiUser>('/auth/me', { method: 'PATCH', body: input });
}
