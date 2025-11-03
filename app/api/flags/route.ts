import { NextResponse } from 'next/server';
import { readCredentialsFromCookies } from '../../../lib/session';
import { setSeen } from '../../../lib/imap';

export async function POST(req: Request) {
  const creds = readCredentialsFromCookies();
  if (!creds) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await req.json();
    const mailbox = String(body.mailbox || 'INBOX');
    const uids = (body.uids as number[]) || [];
    const seen = Boolean(body.seen);
    if (!uids.length) return NextResponse.json({ ok: false, error: 'No uids' }, { status: 400 });
    await setSeen(creds, mailbox, uids, seen);
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || 'Failed to update flags' }, { status: 400 });
  }
}
