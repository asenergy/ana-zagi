import { api } from './client';
import type {
  ContractorGrowthPlan,
  InventoryItem,
  SubscriptionPlan,
  VerificationRequest,
} from '@/data/mock/types';

export async function listVerifications(
  status: 'pending' | 'approved' | 'rejected' = 'pending',
): Promise<VerificationRequest[]> {
  return api<VerificationRequest[]>(`/verifications?status=${status}`);
}

export async function reviewVerification(
  id: string,
  status: 'approved' | 'rejected',
): Promise<VerificationRequest> {
  return api<VerificationRequest>(`/verifications/${id}`, {
    method: 'PATCH',
    body: { status },
  });
}

export async function submitVerification(): Promise<VerificationRequest> {
  return api<VerificationRequest>('/verifications', { method: 'POST', body: {} });
}

export async function listInventory(): Promise<InventoryItem[]> {
  return api<InventoryItem[]>('/inventory');
}

export async function getClientPlans(): Promise<SubscriptionPlan[]> {
  return api<SubscriptionPlan[]>('/plans/client');
}

export async function getContractorPlans(): Promise<ContractorGrowthPlan[]> {
  return api<ContractorGrowthPlan[]>('/plans/contractor');
}
