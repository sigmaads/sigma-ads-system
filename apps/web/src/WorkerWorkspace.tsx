import { useCallback, useEffect, useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database, ProjectStatus } from './database.types'

type ProjectRow = Database['public']['Tables']['projects']['Row']

function readableStatus(status: ProjectStatus) {
  return status.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

export function WorkerWorkspace({
  authError,
  client,
  displayName,
  email,
  userId,
  onSignOut,
}: {
  authError: string
  client: SupabaseClient<Database>
  displayName: string
  email: string
  userId: string
  onSignOut: () => void
}) {
  const [page, setPage] = useState<'Today' | 'My work' | 'Profile'>('Today')
  const [projects, setProjects] = useState<ProjectRow[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  const fetchProjects = useCallback(async () => {
    const { data: memberships, error: membershipError } = await client
      .from('project_members')
      .select('project_id')
      .eq('user_id', userId)
    if (membershipError) throw membershipError

    const projectIds = memberships.map((membership) => membership.project_id)
    if (!projectIds.length) return []

    const { data, error } = await client
      .from('projects')
      .select('*')
      .in('id', projectIds)
      .order('created_at', { ascending: false })
    if (error) throw error
    return data
  }, [client, userId])

  useEffect(() => {
    let active = true
    void fetchProjects().then((data) => {
      if (!active) return
      setProjects(data)
      setErrorMessage('')
    }).catch((error: unknown) => {
      if (active) setErrorMessage(error instanceof Error ? error.message : 'Unable to load your projects.')
    }).finally(() => {
      if (active) setLoading(false)
    })

    return () => {
      active = false
    }
  }, [fetchProjects])

  function refreshProjects() {
    setLoading(true)
    setErrorMessage('')
    void fetchProjects().then((data) => {
      setProjects(data)
    }).catch((error: unknown) => {
      setErrorMessage(error instanceof Error ? error.message : 'Unable to load your projects.')
    }).finally(() => {
      setLoading(false)
    })
  }

  const listedProjects = page === 'Today' ? projects.slice(0, 3) : projects

  return (
    <div className="workspace">
      <header className="topbar">
        <a aria-label="Sigma Ads home" className="brand" href="/">
          <span aria-hidden="true" className="brand-mark">σ</span>
          <span>Sigma Ads</span>
        </a>
        <div className="account-actions">
          <span className="account-name">{displayName}</span>
          <span className="role-badge">Worker</span>
          <button className="button button-quiet" onClick={onSignOut} type="button">Sign out</button>
        </div>
      </header>
      {authError && <p className="workspace-error" role="alert">{authError}</p>}

      <main className="worker-content">
        {page === 'Profile' ? (
          <>
            <PageHeading eyebrow="WORKER" title="My profile" subtitle="Your account details." />
            <section className="profile-card">
              <span aria-hidden="true" className="profile-avatar">
                {displayName.split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('')}
              </span>
              <div>
                <h2>{displayName}</h2>
                <p>{email}</p>
                <span className="role-badge">Worker</span>
              </div>
            </section>
          </>
        ) : (
          <>
            <PageHeading
              eyebrow={page === 'Today' ? 'WORKER HOME' : 'WORKER'}
              title={page === 'Today' ? `Welcome, ${displayName}` : 'My work'}
              subtitle={page === 'Today' ? 'Here are the projects assigned to you.' : 'Your assigned projects.'}
            />
            <section aria-label="Work summary" className="summary-row">
              <article className="summary-card">
                <span>Assigned projects</span>
                <strong>{projects.length}</strong>
              </article>
            </section>
            {loading ? (
              <p aria-live="polite" className="loading-state">Loading your projects…</p>
            ) : errorMessage ? (
              <section className="error-panel" role="alert">
                <p>{errorMessage}</p>
                <button className="button button-secondary" onClick={refreshProjects} type="button">Try again</button>
              </section>
            ) : listedProjects.length ? (
              <div className="record-list">
                {listedProjects.map((project) => (
                  <article className="project-card worker-project" key={project.id}>
                    <div className="project-heading-row">
                      <div>
                        <p className="eyebrow">{project.project_code}</p>
                        <h2>{project.name}</h2>
                      </div>
                      <span className="status-pill">{readableStatus(project.status)}</span>
                    </div>
                    {project.description && <p className="project-description">{project.description}</p>}
                    <p className="worker-project-dates">
                      {project.start_date ? `Starts ${project.start_date}` : 'Start date not set'}
                      {project.end_date ? ` · Due ${project.end_date}` : ''}
                    </p>
                  </article>
                ))}
              </div>
            ) : (
              <section className="empty-state">
                <h2>No projects assigned yet</h2>
                <p>Your Admin will add your work here.</p>
              </section>
            )}
          </>
        )}
      </main>

      <nav aria-label="Worker navigation" className="mobile-nav">
        {(['Today', 'My work', 'Profile'] as const).map((item) => (
          <button
            aria-current={page === item ? 'page' : undefined}
            className={page === item ? 'active' : ''}
            key={item}
            onClick={() => setPage(item)}
            type="button"
          >
            {item}
          </button>
        ))}
      </nav>
    </div>
  )
}

function PageHeading({ eyebrow, subtitle, title }: { eyebrow: string; subtitle: string; title: string }) {
  return (
    <div className="page-heading">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="page-subtitle">{subtitle}</p>
      </div>
    </div>
  )
}
