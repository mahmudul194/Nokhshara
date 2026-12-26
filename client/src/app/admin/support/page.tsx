'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import {
  AdminButton,
  AdminToast,
  PageHeader,
  SlideOver,
  StatusPill,
  TabBar,
} from '@/components/admin/AdminUI';

interface TicketRow {
  id: string;
  subject: string;
  status: string;
  updatedAt: string;
  user: { fullName: string; email: string };
  order?: { orderNumber: string } | null;
  messages: Array<{ id: string; body: string; createdAt: string; sender: { fullName: string; role: string } }>;
}

interface ReviewRow {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  user: { fullName: string };
  product: { title: string };
}

export default function AdminSupportPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<'tickets' | 'reviews'>('tickets');
  const [activeTicket, setActiveTicket] = useState<TicketRow | null>(null);
  const [replyText, setReplyText] = useState('');
  const [toast, setToast] = useState<{ id: string; tone: 'success' | 'error'; text: string } | null>(null);

  const { data: tickets = [] } = useQuery({
    queryKey: ['admin-support'],
    queryFn: () => apiFetch<TicketRow[]>('/admin/support'),
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['admin-reviews'],
    queryFn: () => apiFetch<ReviewRow[]>('/admin/reviews'),
  });

  const sendReply = async (closeAfter = false) => {
    if (!activeTicket || !replyText.trim()) return;
    try {
      await apiFetch(`/admin/support/${activeTicket.id}/reply`, {
        method: 'POST',
        body: JSON.stringify({
          message: replyText.trim(),
          status: closeAfter ? 'resolved' : 'in_progress',
        }),
      });
      setReplyText('');
      await queryClient.invalidateQueries({ queryKey: ['admin-support'] });
      await queryClient.invalidateQueries({ queryKey: ['admin-overview-badge'] });
      setActiveTicket(null);
      setToast({ id: String(Date.now()), tone: 'success', text: closeAfter ? 'Reply sent & ticket resolved' : 'Reply sent' });
    } catch (err) {
      setToast({ id: String(Date.now()), tone: 'error', text: err instanceof Error ? err.message : 'Reply failed' });
    }
  };

  const deleteReview = async (id: string) => {
    await apiFetch(`/admin/reviews/${id}`, { method: 'DELETE' });
    await queryClient.invalidateQueries({ queryKey: ['admin-reviews'] });
    setToast({ id: String(Date.now()), tone: 'success', text: 'Review removed' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Support & Reviews"
        description="Respond to customer messages and moderate product reviews."
      />

      <TabBar
        active={tab}
        onChange={(id) => setTab(id as 'tickets' | 'reviews')}
        tabs={[
          { id: 'tickets', label: 'Support Inbox', count: tickets.length },
          { id: 'reviews', label: 'Product Reviews', count: reviews.length },
        ]}
      />

      {tab === 'tickets' ? (
        <div className="rounded-xl border border-[#E6E5E0] bg-white overflow-hidden">
          <table className="w-full text-left text-[14px]">
            <thead className="bg-[#FAFAF8] text-[12px] font-medium text-[#62625E] border-b border-[#E6E5E0]">
              <tr>
                <th className="px-6 py-3">Subject</th>
                <th className="px-6 py-3">Customer</th>
                <th className="px-6 py-3">Order</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE5]">
              {tickets.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-[#7A7A75]">
                    No support tickets open right now.
                  </td>
                </tr>
              ) : (
                tickets.map((t) => (
                  <tr key={t.id} className="hover:bg-[#FAFAF8]">
                    <td className="px-6 py-4 font-medium text-[#111111]">{t.subject}</td>
                    <td className="px-6 py-4 text-[#52524E]">{t.user.fullName}</td>
                    <td className="px-6 py-4 text-[#62625E]">{t.order ? `#${t.order.orderNumber}` : '—'}</td>
                    <td className="px-6 py-4">
                      <StatusPill status={t.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <AdminButton variant="secondary" size="sm" onClick={() => setActiveTicket(t)}>
                        Open Thread
                      </AdminButton>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.length === 0 ? (
            <div className="rounded-xl border border-[#E6E5E0] bg-white p-10 text-center text-[#7A7A75]">
              No reviews yet.
            </div>
          ) : (
            reviews.map((r) => (
              <div key={r.id} className="rounded-xl border border-[#E6E5E0] bg-white p-5 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-[14px] font-semibold text-[#111111]">
                    {r.product.title} · <span className="text-[#92400E]">{r.rating}/5</span>
                  </p>
                  <p className="text-[14px] text-[#3F3F3C]">{r.comment}</p>
                  <p className="text-[12px] text-[#7A7A75]">
                    {r.user.fullName} · {new Date(r.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <AdminButton variant="ghost" size="sm" className="text-[#9F1239]" onClick={() => deleteReview(r.id)}>
                  <Trash2 className="h-4 w-4" />
                </AdminButton>
              </div>
            ))
          )}
        </div>
      )}

      <SlideOver
        open={Boolean(activeTicket)}
        onClose={() => setActiveTicket(null)}
        title={activeTicket?.subject || ''}
        subtitle={activeTicket ? `${activeTicket.user.fullName} · ${activeTicket.user.email}` : ''}
        footer={
          activeTicket && (
            <>
              <AdminButton variant="secondary" onClick={() => sendReply(false)}>
                Send Reply
              </AdminButton>
              <AdminButton onClick={() => sendReply(true)}>Reply &amp; Resolve</AdminButton>
            </>
          )
        }
      >
        {activeTicket && (
          <div className="space-y-4">
            <div className="space-y-3">
              {activeTicket.messages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-xl p-3.5 text-[14px] ${
                    m.sender.role === 'admin'
                      ? 'bg-[#1B3B2B] text-white ml-6'
                      : 'bg-[#F4F3EE] text-[#111111] mr-6'
                  }`}
                >
                  <p className="text-[11px] opacity-75 mb-1 font-medium">{m.sender.fullName}</p>
                  <p>{m.body}</p>
                </div>
              ))}
            </div>
            <textarea
              rows={4}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Write your reply..."
              className="w-full rounded-lg border border-[#D9D8D2] p-3 text-[14px]"
            />
          </div>
        )}
      </SlideOver>

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
