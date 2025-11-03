import { NextResponse } from 'next/server';
import { readCredentialsFromCookies } from '../../../lib/session';
import { listMailboxes } from '../../../lib/imap';

export async function GET() {
  const creds = readCredentialsFromCookies();
  if (!creds) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  try {
    const boxes = await listMailboxes(creds);
    return NextResponse.json({ ok: true, boxes });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || 'Failed to list mailboxes' }, { status: 400 });
  }
}
