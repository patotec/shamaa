import apiClient from '@/lib/apiClient';
import type { Profile, AdminStats } from '@/types';

export async function getAllUsers(): Promise<Profile[]> {
  const res = await apiClient.get('/users/');
  return res.data;
}

export async function getAdminStats(): Promise<AdminStats> {
  const res = await apiClient.get('/admin/stats/');
  return res.data;
}

/**
 * Promote (or demote) a user via the admin-only server action. The old PATCH
 * to /users/{id}/ with { role } is dead: `role` is now read-only on the
 * serializer, so users could no longer self-promote by editing their own
 * profile payload. Role changes must go through this IsAdminUser endpoint.
 */
export async function promoteToAdmin(
  userId: string,
  role: 'admin' | 'vendor' | 'user' = 'admin',
  shopName?: string
): Promise<void> {
  await apiClient.post(`/users/${userId}/promote/`, {
    role,
    ...(shopName ? { shop_name: shopName } : {}),
  });
}
