import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { AdminWorkspace } from './AdminWorkspace'
import { AuthScreen } from './AuthScreen'
import type { AppRole, Database } from './database.types'
import { supabase } from './lib/supabase'
import { WorkerWorkspace } from './WorkerWorkspace'
import './App.css'

type Profile = Pick<Database['public']['Tables']['profiles']['Row'], 'id' | 'display_name' | 'role'>

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [sessionLoading, setSessionLoading] = useState(supabase !== null)
  const [profileResult, setProfileResult] = useState<{
    userId: string
    profile: Profile | null
    error: string
  } | null>(null)
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    if (!supabase) return

    let active = true
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setAuthError('')
    })

    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return
      if (error) setAuthError(error.message)
      setSession(data.session)
      setSessionLoading(false)
    }).catch((error: unknown) => {
      if (!active) return
      setAuthError(error instanceof Error ? error.message : 'Unable to restore your sign-in.')
      setSessionLoading(false)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!supabase || !session?.user) return

    let active = true

    void (async () => {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('id, display_name, role')
          .eq('id', session.user.id)
          .single()
        if (!active) return
        if (error) {
          setProfileResult({ userId: session.user.id, profile: null, error: error.message })
        } else {
          setProfileResult({ userId: session.user.id, profile: data, error: '' })
        }
      } catch (error) {
        if (!active) return
        setProfileResult({
          userId: session.user.id,
          profile: null,
          error: error instanceof Error ? error.message : 'Unable to load your account.',
        })
      }
    })()

    return () => {
      active = false
    }
  }, [session])

  async function signOut() {
    if (!supabase) return
    try {
      const { error } = await supabase.auth.signOut()
      if (error) setAuthError(error.message)
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Unable to sign out.')
    }
  }

  const currentProfileResult = session && profileResult?.userId === session.user.id
    ? profileResult
    : null

  if (!supabase) {
    return (
      <main className="config-page">
        <section className="config-card">
          <p className="eyebrow">SETUP NEEDED</p>
          <h1>Connect Supabase</h1>
          <p className="page-subtitle">
            Copy <code>apps/web/.env.example</code> to <code>apps/web/.env.local</code>,
            then set the local Supabase URL and anon key.
          </p>
        </section>
      </main>
    )
  }

  if (sessionLoading) {
    return <main className="config-page"><p aria-live="polite">Checking your sign-in…</p></main>
  }

  if (!session) {
    return (
      <>
        {authError && <p className="global-error" role="alert">{authError}</p>}
        <AuthScreen client={supabase} />
      </>
    )
  }

  if (!currentProfileResult) {
    return <main className="config-page"><p aria-live="polite">Loading your account…</p></main>
  }

  if (currentProfileResult.error || !currentProfileResult.profile) {
    return (
      <main className="config-page">
        <section className="config-card">
          <p className="eyebrow">ACCOUNT SETUP</p>
          <h1>We could not load your role</h1>
          <p className="page-subtitle">
            {currentProfileResult.error || 'Your Worker profile is not available yet. Ask an Admin to check your account setup.'}
          </p>
          <button className="button button-quiet" onClick={() => void signOut()} type="button">Sign out</button>
        </section>
      </main>
    )
  }

  const profile = currentProfileResult.profile

  if (!isAppRole(profile.role)) {
    return (
      <main className="config-page">
        <section className="config-card">
          <h1>Account role is not recognized</h1>
          <p className="page-subtitle">Ask an Admin to review your account, then sign in again.</p>
          <button className="button button-quiet" onClick={() => void signOut()} type="button">Sign out</button>
        </section>
      </main>
    )
  }

  return profile.role === 'admin' ? (
    <AdminWorkspace
      authError={authError}
      client={supabase}
      displayName={profile.display_name}
      onSignOut={() => void signOut()}
      userId={session.user.id}
    />
  ) : (
    <WorkerWorkspace
      authError={authError}
      client={supabase}
      displayName={profile.display_name}
      email={session.user.email ?? ''}
      onSignOut={() => void signOut()}
      userId={session.user.id}
    />
  )
}

function isAppRole(role: unknown): role is AppRole {
  return role === 'admin' || role === 'worker'
}
