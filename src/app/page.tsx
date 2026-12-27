import { redirect } from 'next/navigation';
import { getIdentityUser } from '@/lib/auth';

export default async function HomePage() {
  const user = await getIdentityUser();
  if (user) {
    redirect('/dashboard');
  }
  redirect('/login');
}
