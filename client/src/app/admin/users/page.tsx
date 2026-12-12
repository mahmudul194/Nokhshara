'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DataTable } from '@/components/ui/Table';
import { ToastBanner, type ToastMessage } from '@/components/ui/Toast';

interface AdminUsersResponse {
  users: Array<{
    id: string;
    fullName: string;
    email: string;
    phone?: string | null;
    role: 'customer' | 'vendor' | 'admin';
    emailVerified: boolean;
    isActive: boolean;
    createdAt: string;
    vendor?: { storeName: string; slug: string; status: string } | null;
    _count: { orders: number; reviews: number };
  }>;
  pagination: { page: number; total: number; totalPages: number };
}

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const [q, setQ] = useState('');
  const [role, setRole] = useState('all');
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const notify = (tone: 'success' | 'error', text: string) =>
    setToast({ id: String(Date.now()), tone, text });

  const { data } = useQuery({
    queryKey: ['admin-users', q, role, page],
    queryFn: () =>
      apiFetch<AdminUsersResponse>(
        `/admin/users?q=${encodeURIComponent(q)}&role=${role}&page=${page}`,
      ),
  });

  const updateUser = async (
    id: string,
    patch: { role?: string; isActive?: boolean; emailVerified?: boolean },
  ) => {
    try {
      await apiFetch(`/admin/users/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      await queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      notify('success', 'User record updated');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Update failed');
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#D2CFC5] pb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="kicker text-[#1B3B2B]">DIRECTORY &amp; ACCESS</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#111111] mt-1">
            User Directory
          </h1>
        </div>
        <p className="kicker text-[#686865] tabular-nums">
          {data?.pagination.total ?? 0} TOTAL ACCOUNTS
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <input
          type="text"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          placeholder="Search name, email, or phone..."
          className="min-h-[48px] flex-1 min-w-[240px] border border-[#D2CFC5] bg-white px-4 text-[15px]"
        />
        <select
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setPage(1);
          }}
          className="min-h-[48px] border border-[#D2CFC5] bg-white px-4 text-[15px]"
        >
          <option value="all">All Roles</option>
          <option value="customer">Customer</option>
          <option value="vendor">Vendor</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      <DataTable headers={['User', 'Contact', 'Role', 'Activity', 'Status', 'Action']}>
        {(data?.users || []).map((u) => (
          <tr key={u.id}>
            <td>
              <p className="font-medium text-[#111111]">{u.fullName}</p>
              {u.vendor && (
                <p className="text-[13px] text-[#1B3B2B]">Studio: {u.vendor.storeName}</p>
              )}
            </td>
            <td className="text-[#4A4A48]">
              <p>{u.email}</p>
              {u.phone && <p className="text-[13px] tabular-nums">{u.phone}</p>}
            </td>
            <td>
              <select
                value={u.role}
                onChange={(e) => updateUser(u.id, { role: e.target.value })}
                aria-label={`Role for ${u.email}`}
                className="min-h-[40px] border border-[#D2CFC5] bg-white px-3 text-[14px]"
              >
                <option value="customer">customer</option>
                <option value="vendor">vendor</option>
                <option value="admin">admin</option>
              </select>
            </td>
            <td className="tabular-nums text-[#4A4A48]">
              {u._count.orders} orders &bull; {u._count.reviews} reviews
            </td>
            <td>
              <div className="flex flex-col gap-1 items-start">
                <Badge tone={u.isActive ? 'success' : 'danger'}>
                  {u.isActive ? 'active' : 'disabled'}
                </Badge>
                <Badge tone={u.emailVerified ? 'pine' : 'warning'}>
                  {u.emailVerified ? 'verified' : 'unverified'}
                </Badge>
              </div>
            </td>
            <td>
              <div className="flex flex-wrap gap-2">
                {!u.emailVerified && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateUser(u.id, { emailVerified: true })}
                  >
                    Verify
                  </Button>
                )}
                <Button
                  size="sm"
                  variant={u.isActive ? 'danger' : 'primary'}
                  onClick={() => updateUser(u.id, { isActive: !u.isActive })}
                >
                  {u.isActive ? 'Disable' : 'Activate'}
                </Button>
              </div>
            </td>
          </tr>
        ))}
      </DataTable>

      {data && data.pagination.totalPages > 1 && (
        <div className="flex items-center justify-end gap-3">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <span className="text-[14px] tabular-nums text-[#4A4A48]">
            Page {page} of {data.pagination.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= data.pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
