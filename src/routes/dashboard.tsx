import { createFileRoute, redirect, useRouter } from '@tanstack/react-router'
import { supabase } from '../lib/supabase'
import { useQuery } from '@tanstack/react-query'

async function getCurrentUser() {
  const {
    data: { session },
  } = await supabase.auth.getSession()
  if (!session) {
    return null
  }
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error) {
    console.error('Error getting user:', error)
    return null
  }
  return user
}

export const Route = createFileRoute('/dashboard')({
  beforeLoad: async () => {
    const user = await getCurrentUser()
    if (!user) {
      throw redirect({
        to: '/signup',
        search: {
          // Redirect back to the dashboard after login
          redirect: location.href,
        },
      })
    }
  },
  component: Dashboard,
})

function Dashboard() {
  const router = useRouter()
  const { data: user } = useQuery({
    queryKey: ['user'],
    queryFn: getCurrentUser,
  })

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.invalidate().finally(() => router.navigate({ to: '/' }))
  }

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-4xl font-bold font-display">
        Welcome, {user?.email?.split('@')[0] || 'Customer'}!
      </h1>
      <p className="mt-4 text-lg">This is your personal dashboard.</p>
      <button
        onClick={handleSignOut}
        className="mt-8 rounded-md bg-burgundy px-6 py-3 text-lg font-semibold text-cream shadow-lg hover:bg-burgundy/90"
      >
        Sign Out
      </button>
    </div>
  )
}