import { NextResponse } from 'next/server';
import { readCredentialsFromCookies } from '../../../lib/session';
import { sendEmail } from '../../../lib/smtp';

export async function POST(req: Request) {
  const creds = readCredentialsFromCookies();
  if (!creds) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await req.json();
    const { to, subject, html, text, cc, bcc } = body;
    if (!to || !subject) return NextResponse.json({ ok: false, error: 'Missing to or subject' }, { status: 400 });
    const info = await sendEmail(creds, { to, subject, html, text, cc, bcc });
    return NextResponse.json({ ok: true, messageId: info.messageId });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || 'Failed to send' }, { status: 400 });
  }
}
