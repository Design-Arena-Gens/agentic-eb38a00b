"use client";
import React from 'react';
import { useRouter, useParams } from 'next/navigation';

interface Box { path: string; name: string }
interface Item { uid: number; subject: string; from: string; to: string; date: string; seen: boolean; size: number }

export default function MailboxPage() {
  const router = useRouter();
  const params = useParams();
  const mailbox = decodeURIComponent(String(params?.mailbox || 'INBOX'));

  const [boxes, setBoxes] = React.useState<Box[]>([]);
  const [items, setItems] = React.useState<Item[]>([]);
  const [total, setTotal] = React.useState(0);
  const [page, setPage] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const [selectedUid, setSelectedUid] = React.useState<number | null>(null);
  const [messageHtml, setMessageHtml] = React.useState<string | null>(null);
  const [messageText, setMessageText] = React.useState<string | null>(null);
  const [messageHeader, setMessageHeader] = React.useState<{ subject: string; from: string; to: string; date: string; seen: boolean } | null>(null);

  const [composeOpen, setComposeOpen] = React.useState(false);
  const [composeTo, setComposeTo] = React.useState('');
  const [composeSubj, setComposeSubj] = React.useState('');
  const [composeBody, setComposeBody] = React.useState('');
  const [sending, setSending] = React.useState(false);

  async function fetchBoxes() {
    const res = await fetch('/api/mailboxes');
    if (res.status === 401) { router.push('/login'); return; }
    const data = await res.json();
    if (data.ok) setBoxes(data.boxes);
  }

  async function fetchItems(resetPage = true) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/messages?mailbox=${encodeURIComponent(mailbox)}&page=${resetPage ? 0 : page}&pageSize=25`);
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'Failed');
      setItems(data.items);
      setTotal(data.total);
      if (resetPage) setPage(0);
    } catch (e: any) {
      setError(e.message || 'Failed to load messages');
    } finally {
      setLoading(false);
    }
  }

  async function fetchMessage(uid: number) {
    setSelectedUid(uid);
    setMessageHtml(null);
    setMessageText('Loading?');
    const res = await fetch(`/api/message?mailbox=${encodeURIComponent(mailbox)}&uid=${uid}`);
    const data = await res.json();
    if (data.ok) {
      setMessageHtml(data.message.html || null);
      setMessageText(data.message.text || null);
      setMessageHeader({ subject: data.message.subject, from: data.message.from, to: data.message.to, date: data.message.date, seen: data.message.seen });
    } else {
      setMessageText('Failed to load message');
    }
  }

  async function markSeen(seen: boolean) {
    if (!selectedUid) return;
    await fetch('/api/flags', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mailbox, uids: [selectedUid], seen }) });
    setItems(prev => prev.map(it => it.uid === selectedUid ? { ...it, seen } : it));
    if (messageHeader) setMessageHeader({ ...messageHeader, seen });
  }

  async function move(toMailbox: string) {
    if (!selectedUid) return;
    await fetch('/api/move', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fromMailbox: mailbox, toMailbox, uids: [selectedUid] }) });
    router.push(`/mail/${encodeURIComponent(toMailbox)}`);
  }

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  }

  async function send() {
    setSending(true);
    try {
      const res = await fetch('/api/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ to: composeTo, subject: composeSubj, text: composeBody }) });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'Failed to send');
      setComposeOpen(false); setComposeTo(''); setComposeSubj(''); setComposeBody('');
    } catch (e) {
      alert((e as any).message || 'Send failed');
    } finally {
      setSending(false);
    }
  }

  React.useEffect(() => { fetchBoxes(); }, []);
  React.useEffect(() => { fetchItems(true); setSelectedUid(null); setMessageHtml(null); setMessageText(null); }, [mailbox]);

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <div className="sidebar">
        <div className="header">
          <div className="bold">Agentic Mail</div>
          <div className="toolbar">
            <button className="btn" onClick={() => setComposeOpen(true)}>Compose</button>
            <button className="btn secondary" onClick={logout}>Logout</button>
          </div>
        </div>
        <div style={{ padding: 12 }}>
          {boxes.map(b => (
            <div key={b.path} className="mt-2">
              <a onClick={() => router.push(`/mail/${encodeURIComponent(b.path)}`)} style={{ cursor: 'pointer', color: mailbox === b.path ? '#2563eb' : undefined }}>{b.name}</a>
            </div>
          ))}
        </div>
      </div>
      <div className="main" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
        <div style={{ borderRight: '1px solid #e2e8f0' }}>
          <div className="header">
            <div className="toolbar">
              <button className="btn secondary" onClick={() => fetchItems(false)} disabled={loading}>Refresh</button>
              <span className="badge">{total} msgs</span>
            </div>
            <div className="muted">{mailbox}</div>
          </div>
          <div className="mail-list">
            {loading && <div className="p-4">Loading?</div>}
            {error && <div className="p-4" style={{ color: '#b91c1c' }}>{error}</div>}
            {!loading && !error && items.map(it => (
              <div key={it.uid} className="mail-item" onClick={() => fetchMessage(it.uid)} style={{ cursor: 'pointer', background: selectedUid === it.uid ? '#eef2ff' : undefined }}>
                <div className="bold" style={{ color: it.seen ? '#64748b' : '#0f172a' }}>{it.from}</div>
                <div>
                  <div className="bold" style={{ color: it.seen ? '#64748b' : '#0f172a' }}>{it.subject}</div>
                  <div className="muted text-sm">To: {it.to}</div>
                </div>
                <div className="muted" style={{ textAlign: 'right' }}>{new Date(it.date).toLocaleString()}</div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <div className="header">
            <div className="toolbar">
              <button className="btn secondary" onClick={() => markSeen(true)} disabled={!selectedUid}>Mark read</button>
              <button className="btn secondary" onClick={() => markSeen(false)} disabled={!selectedUid}>Mark unread</button>
              <div className="separator" style={{ width: 1, height: 24 }} />
              <select className="input" style={{ width: 200 }} onChange={(e) => e.target.value && move(e.target.value)}>
                <option value="">Move to?</option>
                {boxes.filter(b => b.path !== mailbox).map(b => (
                  <option key={b.path} value={b.path}>{b.name}</option>
                ))}
              </select>
            </div>
            <div />
          </div>
          <div className="mail-list" style={{ padding: 16 }}>
            {!selectedUid && <div className="muted">Select a message</div>}
            {selectedUid && (
              <div className="card p-6">
                {messageHeader && (
                  <div className="mb-4">
                    <div className="text-xl bold">{messageHeader.subject}</div>
                    <div className="muted mt-2">From: {messageHeader.from}</div>
                    <div className="muted">To: {messageHeader.to}</div>
                    <div className="muted">Date: {new Date(messageHeader.date).toLocaleString()}</div>
                  </div>
                )}
                <div className="separator" />
                {messageHtml ? (
                  <div dangerouslySetInnerHTML={{ __html: messageHtml }} />
                ) : (
                  <pre style={{ whiteSpace: 'pre-wrap' }}>{messageText}</pre>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {composeOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="card" style={{ width: 700 }}>
            <div className="p-6">
              <div className="flex" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                <div className="bold text-lg">New message</div>
                <button className="btn secondary" onClick={() => setComposeOpen(false)}>Close</button>
              </div>
              <div className="mt-4">
                <label className="text-sm muted">To</label>
                <input className="input mt-2" value={composeTo} onChange={e => setComposeTo(e.target.value)} placeholder="recipient@example.com" />
              </div>
              <div className="mt-4">
                <label className="text-sm muted">Subject</label>
                <input className="input mt-2" value={composeSubj} onChange={e => setComposeSubj(e.target.value)} placeholder="Subject" />
              </div>
              <div className="mt-4">
                <label className="text-sm muted">Message</label>
                <textarea className="input mt-2" rows={10} value={composeBody} onChange={e => setComposeBody(e.target.value)} placeholder="Write your message?" />
              </div>
              <div className="mt-6">
                <button className="btn" onClick={send} disabled={sending || !composeTo || !composeSubj}>{sending ? 'Sending?' : 'Send'}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
