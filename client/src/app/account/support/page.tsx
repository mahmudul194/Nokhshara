'use client';

import { useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import {
  AdminButton,
  AdminToast,
  PageHeader,
  SlideOver,
  StatusPill,
  TabBar,
} from '@/components/admin/AdminUI';

interface Ticket {
  id: string;
  subject: string;
  status: string;
  order?: { orderNumber: string } | null;
  messages: Array<{ id: string; body: string; createdAt: string; sender: { fullName: string; role: string } }>;
}

export default function CustomerSupportPage() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeTicket, setActiveTicket] = useState<Ticket | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [replyText, setReplyText] = useState('');
  const [toast, setToast] = useState<{ id: string; tone: 'success' | 'error'; text: string } | null>(null);

  const { data: tickets = [], isLoading } = useQuery({
    queryKey: ['customer-support', statusFilter],
    queryFn: () => apiFetch<Ticket[]>(`/customer/support?status=${statusFilter}`),
  });

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/customer/support', {
        method: 'POST',
        body: JSON.stringify({ subject, message }),
      });
      await queryClient.invalidateQueries({ queryKey: ['customer-support'] });
      setNewOpen(false);
      setSubject('');
      setMessage('');
      setToast({ id: String(Date.now()), tone: 'success', text: 'Support ticket opened' });
    } catch (err) {
      setToast({ id: String(Date.now()), tone: 'error', text: err instanceof Error ? err.message : 'Submit failed' });
    }
  };

  const handleReply = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !replyText.trim()) return;
    try {
      await apiFetch(`/customer/support/${activeTicket.id}/messages`, {
        method: 'POST',
        body: JSON.stringify({ body: replyText.trim() }),
      });
      setReplyText('');
      await queryClient.invalidateQueries({ queryKey: ['customer-support'] });
      setActiveTicket(null);
      setToast({ id: String(Date.now()), tone: 'success', text: 'Reply sent' });
    } catch (err) {
      setToast({ id: String(Date.now()), tone: 'error', text: err instanceof Error ? err.message : 'Reply failed' });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Support"
        description="Get help with an order, delivery question, or return."
        actions={
          <AdminButton onClick={() => setNewOpen(true)}>
            <Plus className="h-4 w-4" />
            New Ticket
          </AdminButton>
        }
      />

      <TabBar
        active={statusFilter}
        onChange={setStatusFilter}
        tabs={[
          { id: 'all', label: 'All Tickets' },
          { id: 'open', label: 'Open' },
          { id: 'resolved', label: 'Resolved' },
        ]}
      />

      <div className="rounded-xl border border-[#E6E5E0] bg-white overflow-hidden">
        <table className="w-full text-left text-[14px]">
          <thead className="bg-[#FAFAF8] text-[12px] font-medium text-[#62625E] border-b border-[#E6E5E0]">
            <tr>
              <th className="px-6 py-3">Subject</th>
              <th className="px-6 py-3">Order</th>
              <th className="px-6 py-3">Messages</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFECE5]">
            {isLoading ? (
              <tr>
                <td colSpan={5} className="px-6 py-10 text-center text-[#7A7A75]">
                  Loading tickets...
                </td>
              </tr>
            ) : tickets.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-10 text-center text-[#7A7A75]">
                  No support tickets yet.
                </td>
              </tr>
            ) : (
              tickets.map((t) => (
                <tr key={t.id} className="hover:bg-[#FAFAF8]">
                  <td className="px-6 py-4 font-medium text-[#111111]">{t.subject}</td>
                  <td className="px-6 py-4 text-[#62625E]">{t.order ? `#${t.order.orderNumber}` : '—'}</td>
                  <td className="px-6 py-4 tabular-nums text-[#52524E]">{t.messages.length}</td>
                  <td className="px-6 py-4">
                    <StatusPill status={t.status} />
                  </td>
                  <td className="px-6 py-4 text-right">
                    <AdminButton variant="secondary" size="sm" onClick={() => setActiveTicket(t)}>
                      View Thread
                    </AdminButton>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Thread SlideOver */}
      <SlideOver
        open={Boolean(activeTicket)}
        onClose={() => setActiveTicket(null)}
        title={activeTicket?.subject || ''}
        subtitle={activeTicket?.order ? `Order #${activeTicket.order.orderNumber}` : 'General support'}
        footer={
          activeTicket && (
            <AdminButton type="submit" form="reply-ticket-form">
              Send Reply
            </AdminButton>
          )
        }
      >
        {activeTicket && (
          <div className="space-y-4">
            <div className="space-y-3">
              {activeTicket.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`rounded-xl p-3.5 text-[14px] ${
                    msg.sender.role === 'customer'
                      ? 'bg-[#1B3B2B] text-white ml-6'
                      : 'bg-[#F4F3EE] text-[#111111] mr-6'
                  }`}
                >
                  <p className="text-[11px] opacity-75 mb-1 font-medium">{msg.sender.fullName}</p>
                  <p>{msg.body}</p>
                </div>
              ))}
            </div>
            <form id="reply-ticket-form" onSubmit={handleReply}>
              <textarea
                rows={4}
                required
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a reply..."
                className="w-full rounded-lg border border-[#D9D8D2] p-3 text-[14px]"
              />
            </form>
          </div>
        )}
      </SlideOver>

      {/* New Ticket SlideOver */}
      <SlideOver
        open={newOpen}
        onClose={() => setNewOpen(false)}
        title="Open Support Ticket"
        subtitle="Our team will respond as soon as possible."
        footer={
          <>
            <AdminButton variant="secondary" onClick={() => setNewOpen(false)}>
              Cancel
            </AdminButton>
            <AdminButton type="submit" form="new-ticket-form">
              Submit Ticket
            </AdminButton>
          </>
        }
      >
        <form id="new-ticket-form" onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-[#3F3F3C]">Subject *</label>
            <input
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Delivery update needed"
              className="w-full h-10 rounded-lg border border-[#D9D8D2] px-3 text-[14px]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-[#3F3F3C]">Message *</label>
            <textarea
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe how we can help..."
              className="w-full rounded-lg border border-[#D9D8D2] p-3 text-[14px]"
            />
          </div>
        </form>
      </SlideOver>

      <AdminToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
