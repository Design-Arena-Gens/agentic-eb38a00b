import { NextResponse } from 'next/server';
import { readCredentialsFromCookies } from '../../../lib/session';
import { listMessages } from '../../../lib/imap';

export async function GET(req: Request) {
  const creds = readCredentialsFromCookies();
  if (!creds) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const mailbox = searchParams.get('mailbox') || 'INBOX';
  const page = Number(searchParams.get('page') || '0');
  const pageSize = Number(searchParams.get('pageSize') || '25');
  try {
    const data = await listMessages(creds, mailbox, page, pageSize);
    return NextResponse.json({ ok: true, ...data });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || 'Failed to list messages' }, { status: 400 });
  }
}
