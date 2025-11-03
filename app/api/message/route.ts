import { NextResponse } from 'next/server';
import { readCredentialsFromCookies } from '../../../lib/session';
import { getMessage } from '../../../lib/imap';

export async function GET(req: Request) {
  const creds = readCredentialsFromCookies();
  if (!creds) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const mailbox = searchParams.get('mailbox') || 'INBOX';
  const uid = Number(searchParams.get('uid'));
  if (!uid) return NextResponse.json({ ok: false, error: 'Missing uid' }, { status: 400 });
  try {
    const message = await getMessage(creds, mailbox, uid);
    return NextResponse.json({ ok: true, message });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || 'Failed to get message' }, { status: 400 });
  }
}
