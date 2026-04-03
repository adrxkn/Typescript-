import { redirect } from 'next/navigation'

// the root URL would users to dashboard if logged in, or to login page if not.
export default function Home() {
  redirect('/login')
}