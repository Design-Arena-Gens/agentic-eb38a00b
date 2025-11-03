import { NextResponse } from 'next/server';
import { clearCredentialsOnResponse } from '../../../../lib/session';

export async function POST() {
  const res = NextResponse.json({ ok: true });
  clearCredentialsOnResponse(res);
  return res;
}
