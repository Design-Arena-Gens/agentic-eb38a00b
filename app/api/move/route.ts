import { NextResponse } from 'next/server';
import { readCredentialsFromCookies } from '../../../lib/session';
import { moveMessages } from '../../../lib/imap';

export async function POST(req: Request) {
  const creds = readCredentialsFromCookies();
  if (!creds) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await req.json();
    const fromMailbox = String(body.fromMailbox || 'INBOX');
    const toMailbox = String(body.toMailbox);
    const uids = (body.uids as number[]) || [];
    if (!toMailbox) return NextResponse.json({ ok: false, error: 'Missing toMailbox' }, { status: 400 });
    if (!uids.length) return NextResponse.json({ ok: false, error: 'No uids' }, { status: 400 });
    await moveMessages(creds, fromMailbox, toMailbox, uids);
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || 'Failed to move messages' }, { status: 400 });
  }
}
