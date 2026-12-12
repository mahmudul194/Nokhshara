'use client';

import { useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';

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
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [replyText, setReplyText] = useState('');

  const { data: tickets = [] } = useQuery({
    queryKey: ['customer-support', statusFilter],
    queryFn: () => apiFetch<Ticket[]>(`/customer/support?status=${statusFilter}`),
  });

  const activeTicket = tickets.find((t) => t.id === selectedId) || tickets[0];

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    await apiFetch('/customer/support', {
      method: 'POST',
      body: JSON.stringify({ subject, message }),
    });
    await queryClient.invalidateQueries({ queryKey: ['customer-support'] });
    setNewOpen(false);
    setSubject('');
    setMessage('');
  };

  const handleReply = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !replyText.trim()) return;
    await apiFetch(`/customer/support/${activeTicket.id}/messages`, {
      method: 'POST',
      body: JSON.stringify({ body: replyText }),
    });
    await queryClient.invalidateQueries({ queryKey: ['customer-support'] });
    setReplyText('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E7E5DF] pb-4">
        <div>
          <p className="kicker text-[#8C6239]">DISPUTES &amp; CARE</p>
          <h1 className="font-display text-2xl font-semibold text-[#141416] mt-1">Support Tickets</h1>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 border border-[#E7E5DF] bg-white px-3 text-xs"
          >
            <option value="all">All Tickets</option>
            <option value="open">Open</option>
            <option value="resolved">Resolved</option>
          </select>
          <Button onClick={() => setNewOpen(true)}>+ Open New Ticket</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-5 divide-y divide-[#E7E5DF] border border-[#E7E5DF] bg-white">
          {tickets.length === 0 ? (
            <p className="p-6 text-sm text-[#71717A]">No support tickets.</p>
          ) : (
            tickets.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedId(t.id)}
                className={`w-full p-4 text-left space-y-1 ${
                  activeTicket?.id === t.id ? 'bg-[#FAF9F6]' : 'hover:bg-[#FAF9F6]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[#141416]">{t.subject}</span>
                  <Badge tone={t.status === 'resolved' ? 'sage' : 'amber'}>{t.status}</Badge>
                </div>
                {t.order && <p className="text-xs text-[#71717A]">Order: {t.order.orderNumber}</p>}
              </button>
            ))
          )}
        </div>

        <div className="md:col-span-7 border border-[#E7E5DF] bg-white p-6 flex flex-col justify-between min-h-[360px]">
          {activeTicket ? (
            <>
              <div className="space-y-4">
                <h2 className="font-display text-lg font-semibold border-b border-[#E7E5DF] pb-3">
                  {activeTicket.subject}
                </h2>
                <div className="space-y-3 max-h-64 overflow-y-auto scrollbar-minimal">
                  {activeTicket.messages.map((m) => (
                    <div key={m.id} className="border border-[#E7E5DF] bg-[#FAF9F6] p-3 text-sm space-y-1">
                      <div className="flex justify-between text-xs text-[#71717A]">
                        <span className="font-medium text-[#141416]">{m.sender.fullName}</span>
                        <span>{new Date(m.createdAt).toLocaleString()}</span>
                      </div>
                      <p className="text-[#52525B]">{m.body}</p>
                    </div>
                  ))}
                </div>
              </div>

              <form onSubmit={handleReply} className="flex gap-2 pt-4 border-t border-[#E7E5DF]">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a reply..."
                  className="h-10 flex-1 border border-[#E7E5DF] px-3 text-sm"
                />
                <Button type="submit">Send</Button>
              </form>
            </>
          ) : (
            <p className="text-sm text-[#71717A]">Select a ticket to view the conversation.</p>
          )}
        </div>
      </div>

      <Modal open={newOpen} onClose={() => setNewOpen(false)} title="Open Support Ticket">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input label="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} required />
          <div className="space-y-1.5">
            <label className="kicker text-[#52525B]">Message</label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full border border-[#E7E5DF] p-3 text-sm"
            />
          </div>
          <Button type="submit" className="w-full">Submit Ticket</Button>
        </form>
      </Modal>
    </div>
  );
}
