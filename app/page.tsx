import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export default function Home() {
  const hasCreds = !!cookies().get('agentic_mail_creds');
  if (!hasCreds) {
    redirect('/login');
  } else {
    redirect('/mail/INBOX');
  }
}
