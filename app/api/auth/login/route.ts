import { NextResponse } from 'next/server';
import { MailCredentials } from '../../../../lib/types';
import { saveCredentialsToResponse } from '../../../../lib/session';
import { verifyImap } from '../../../../lib/imap';
import { verifySmtp } from '../../../../lib/smtp';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const creds: MailCredentials = {
      imapHost: String(body.imapHost),
      imapPort: Number(body.imapPort),
      imapSecure: Boolean(body.imapSecure),
      smtpHost: String(body.smtpHost),
      smtpPort: Number(body.smtpPort),
      smtpSecure: Boolean(body.smtpSecure),
      user: String(body.user),
      pass: String(body.pass),
    };

    await verifyImap(creds);
    await verifySmtp(creds);

    const res = NextResponse.json({ ok: true });
    saveCredentialsToResponse(res, creds);
    return res;
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || 'Login failed' }, { status: 400 });
  }
}
