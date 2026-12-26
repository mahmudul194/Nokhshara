'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { AdminButton, AdminToast, PageHeader, StatusPill, TabBar } from '@/components/admin/AdminUI';

interface UserRow {
  id: string;
  fullName: string;
  email: string;
  phone?: string | null;
  role: 'customer' | 'vendor' | 'admin';
  emailVerified: boolean;
  isActive: boolean;
  createdAt: string;
  vendor?: { storeName: string; status: string } | null;
  _count: { orders: number; reviews: number };
}

function AdminUsersInner() {
  const sp = useSearchParams();
  const queryClient = useQueryClient();
  const [q, setQ] = useState(sp.get('q') || '');
  const [role, setRole] = useState('all');
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState<{ id: string; tone: 'success' | 'error'; text: string } | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', q, role, page],
    queryFn: () =>
      apiFetch<{ users: UserRow[]; pagination: { page: number; total: number; totalPages: number } }>(
        `/admin/users?q=${encodeURIComponent(q)}&role=${role}&page=${page}`,
      ),
  });

  const updateUser = async (id: string, patch: { role?: string; isActive?: boolean; emailVerified?: boolean }) => {
    try {
      await apiFetch(`/admin/users/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      await queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      setToast({ id: String(Date.now()), tone: 'success', text: 'User updated' });
    } catch (err) {
      setToast({ id: String(Date.now()), tone: 'error', text: err instanceof Error ? err.message : 'Update failed' });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers & Users"
        description="View everyone registered on Nokshara, verify accounts, or manage access."
      />

      <TabBar
        active={role}
        onChange={(id) => {
          setRole(id);
          setPage(1);
        }}
        tabs={[
          { id: 'all', label: 'All Users' },
          { id: 'customer', label: 'Customers' },
          { id: 'vendor', label: 'Sellers' },
          { id: 'admin', label: 'Admins' },
        ]}
      />

      <div className="relative max-w-md">
        <Search className="h-4 w-4 text-[#7A7A75] absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          placeholder="Search name or email..."
          className="w-full h-10 rounded-lg border border-[#D9D8D2] bg-white pl-9 pr-3 text-[14px]"
        />
      </div>

      <div className="rounded-xl border border-[#E6E5E0] bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px]">
            <thead className="bg-[#FAFAF8] text-[12px] font-medium text-[#62625E] border-b border-[#E6E5E0]">
              <tr>
                <th className="px-6 py-3">User</th>
                <th className="px-6 py-3">Role</th>
                <th className="px-6 py-3">Orders</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE5]">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-[#7A7A75]">
                    Loading users...
                  </td>
                </tr>
              ) : (data?.users ?? []).length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-[#7A7A75]">
                    No users found.
                  </td>
                </tr>
              ) : (
                (data?.users ?? []).map((u) => (
                  <tr key={u.id} className="hover:bg-[#FAFAF8]">
                    <td className="px-6 py-4">
                      <p className="font-medium text-[#111111]">{u.fullName}</p>
                      <p className="text-[12px] text-[#7A7A75]">{u.email}</p>
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={u.role}
                        onChange={(e) => updateUser(u.id, { role: e.target.value })}
                        className="h-9 rounded-lg border border-[#D9D8D2] bg-white px-2.5 text-[13px] capitalize"
                      >
                        <option value="customer">Customer</option>
                        <option value="vendor">Seller</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 tabular-nums">{u._count.orders}</td>
                    <td className="px-6 py-4">
                      <StatusPill status={u.isActive ? 'active' : 'blocked'} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex gap-2">
                        {!u.emailVerified && (
                          <AdminButton
                            variant="secondary"
                            size="sm"
                            onClick={() => updateUser(u.id, { emailVerified: true })}
                          >
                            Verify
                          </AdminButton>
                        )}
                        <AdminButton
                          variant={u.isActive ? 'danger' : 'secondary'}
                          size="sm"
                          onClick={() => updateUser(u.id, { isActive: !u.isActive })}
                        >
                          {u.isActive ? 'Block' : 'Unblock'}
                        </AdminButton>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<div className="py-12 text-sm text-[#62625E]">Loading users...</div>}>
      <AdminUsersInner />
    </Suspense>
  );
}
