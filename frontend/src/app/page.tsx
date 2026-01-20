import { redirect } from 'next/navigation';

export default function Home() {
  // Automatically redirect to the secure login page
  redirect('/login');
}