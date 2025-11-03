"use client";
import React from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [imapHost, setImapHost] = React.useState('');
  const [imapPort, setImapPort] = React.useState(993);
  const [imapSecure, setImapSecure] = React.useState(true);

  const [smtpHost, setSmtpHost] = React.useState('');
  const [smtpPort, setSmtpPort] = React.useState(465);
  const [smtpSecure, setSmtpSecure] = React.useState(true);

  const [user, setUser] = React.useState('');
  const [pass, setPass] = React.useState('');

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imapHost, imapPort, imapSecure, smtpHost, smtpPort, smtpSecure, user, pass }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Login failed');
      router.push('/mail/INBOX');
    } catch (e: any) {
      setError(e.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
      <div className="card" style={{ width: 600 }}>
        <div className="p-6">
          <h1 className="m-0 text-2xl bold">Sign in to your mailbox</h1>
          <p className="muted mt-2">This app connects directly to your IMAP/SMTP server. No third-party services.</p>
          <form onSubmit={onSubmit} className="mt-6 flex-col gap-4">
            <div className="flex gap-4">
              <div style={{ flex: 1 }}>
                <label className="text-sm muted">IMAP host</label>
                <input className="input mt-2" value={imapHost} onChange={e => setImapHost(e.target.value)} placeholder="imap.example.com" required />
              </div>
              <div>
                <label className="text-sm muted">Port</label>
                <input className="input mt-2" type="number" value={imapPort} onChange={e => setImapPort(Number(e.target.value))} required />
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                <label className="text-sm muted" style={{ display: 'block' }}>Secure</label>
                <input className="mt-2" type="checkbox" checked={imapSecure} onChange={e => setImapSecure(e.target.checked)} />
              </div>
            </div>

            <div className="flex gap-4">
              <div style={{ flex: 1 }}>
                <label className="text-sm muted">SMTP host</label>
                <input className="input mt-2" value={smtpHost} onChange={e => setSmtpHost(e.target.value)} placeholder="smtp.example.com" required />
              </div>
              <div>
                <label className="text-sm muted">Port</label>
                <input className="input mt-2" type="number" value={smtpPort} onChange={e => setSmtpPort(Number(e.target.value))} required />
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                <label className="text-sm muted" style={{ display: 'block' }}>Secure</label>
                <input className="mt-2" type="checkbox" checked={smtpSecure} onChange={e => setSmtpSecure(e.target.checked)} />
              </div>
            </div>

            <div className="flex gap-4">
              <div style={{ flex: 1 }}>
                <label className="text-sm muted">Email</label>
                <input className="input mt-2" type="email" value={user} onChange={e => setUser(e.target.value)} placeholder="you@example.com" required />
              </div>
              <div style={{ flex: 1 }}>
                <label className="text-sm muted">Password / App password</label>
                <input className="input mt-2" type="password" value={pass} onChange={e => setPass(e.target.value)} required />
              </div>
            </div>

            {error && <div className="mt-4" style={{ color: '#b91c1c' }}>{error}</div>}
            <div className="mt-6">
              <button className="btn" disabled={loading} type="submit">{loading ? 'Connecting?' : 'Sign in'}</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
