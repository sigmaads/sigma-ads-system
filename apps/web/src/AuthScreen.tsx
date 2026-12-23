import { useState, type FormEvent } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

export function AuthScreen({ client }: { client: SupabaseClient<Database> }) {
  const [isSigningUp, setIsSigningUp] = useState(false)
  const [busy, setBusy] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')
    setBusy(true)

    const form = new FormData(event.currentTarget)
    const email = String(form.get('email')).trim()
    const password = String(form.get('password'))

    try {
      if (isSigningUp) {
        const displayName = String(form.get('displayName')).trim()
        const { data, error } = await client.auth.signUp({
          email,
          password,
          options: { data: { display_name: displayName } },
        })

        if (error) throw error
        if (!data.session) {
          setSuccessMessage('Check your email to finish creating your Worker account.')
        }
      } else {
        const { error } = await client.auth.signInWithPassword({ email, password })
        if (error) throw error
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Unable to complete sign-in.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-page">
      <section aria-labelledby="auth-title" className="auth-card">
        <div className="auth-brand">
          <span aria-hidden="true" className="brand-mark">σ</span>
          <span>Sigma Ads</span>
        </div>
        <p className="eyebrow">TEAM WORKSPACE</p>
        <h1 id="auth-title">{isSigningUp ? 'Create a Worker account' : 'Welcome back'}</h1>
        <p className="page-subtitle">
          {isSigningUp
            ? 'Sign up to receive work from your Admin.'
            : 'Sign in to open your Admin or Worker workspace.'}
        </p>

        <form className="auth-form" onSubmit={submit}>
          {isSigningUp && (
            <label>
              <span>Your name</span>
              <input autoComplete="name" maxLength={120} name="displayName" required />
            </label>
          )}
          <label>
            <span>Email</span>
            <input autoComplete="email" name="email" required type="email" />
          </label>
          <label>
            <span>Password</span>
            <input
              autoComplete={isSigningUp ? 'new-password' : 'current-password'}
              minLength={isSigningUp ? 8 : undefined}
              name="password"
              required
              type="password"
            />
            {isSigningUp && <small>Use at least 8 characters.</small>}
          </label>

          {errorMessage && <p className="form-message form-error" role="alert">{errorMessage}</p>}
          {successMessage && <p className="form-message form-success" role="status">{successMessage}</p>}

          <button className="button button-primary button-wide" disabled={busy} type="submit">
            {busy ? 'Please wait…' : isSigningUp ? 'Create Worker account' : 'Sign in'}
          </button>
        </form>

        <div className="auth-switch">
          {isSigningUp ? (
            <>
              Already have an account?
              <button onClick={() => setIsSigningUp(false)} type="button">Sign in</button>
            </>
          ) : (
            <>
              New to the team?
              <button onClick={() => setIsSigningUp(true)} type="button">Create a Worker account</button>
            </>
          )}
        </div>
        <p className="auth-footnote">Admin access is assigned by an existing Admin.</p>
      </section>
    </main>
  )
}
