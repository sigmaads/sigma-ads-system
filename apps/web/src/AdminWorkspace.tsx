import { useCallback, useEffect, useState, type FormEvent } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database, ProjectStatus } from './database.types'

type ClientRow = Database['public']['Tables']['clients']['Row']
type ProjectRow = Database['public']['Tables']['projects']['Row']
type ProjectMemberRow = Database['public']['Tables']['project_members']['Row']
type ProfileRow = Pick<Database['public']['Tables']['profiles']['Row'], 'id' | 'display_name' | 'role'>
type ProjectView = ProjectRow & { clientName: string; members: ProfileRow[] }

type NewProject = {
  clientId: string
  description: string
  endDate: string
  name: string
  startDate: string
}

function messageFrom(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}

function readableStatus(status: ProjectStatus) {
  return status.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

async function fetchWorkspaceData(client: SupabaseClient<Database>) {
  const [clientsResult, projectsResult, membersResult, profilesResult] = await Promise.all([
    client.from('clients').select('*').order('name'),
    client.from('projects').select('*').order('created_at', { ascending: false }),
    client.from('project_members').select('*'),
    client.from('profiles').select('id, display_name, role').order('display_name'),
  ])

  if (clientsResult.error) throw clientsResult.error
  if (projectsResult.error) throw projectsResult.error
  if (membersResult.error) throw membersResult.error
  if (profilesResult.error) throw profilesResult.error

  const profilesById = new Map(profilesResult.data.map((profile) => [profile.id, profile]))
  const memberIdsByProject = new Map<string, ProjectMemberRow[]>()
  for (const member of membersResult.data) {
    const current = memberIdsByProject.get(member.project_id) ?? []
    current.push(member)
    memberIdsByProject.set(member.project_id, current)
  }

  const clientsById = new Map(clientsResult.data.map((item) => [item.id, item.name]))
  return {
    clients: clientsResult.data,
    team: profilesResult.data.filter((profile) => profile.role === 'worker'),
    projects: projectsResult.data.map((project) => ({
      ...project,
      clientName: clientsById.get(project.client_id) ?? 'Client unavailable',
      members: (memberIdsByProject.get(project.id) ?? [])
        .map((member) => profilesById.get(member.user_id))
        .filter((profile): profile is ProfileRow => profile !== undefined),
    })),
  }
}

export function AdminWorkspace({
  authError,
  client,
  displayName,
  userId,
  onSignOut,
}: {
  authError: string
  client: SupabaseClient<Database>
  displayName: string
  userId: string
  onSignOut: () => void
}) {
  const [page, setPage] = useState<'Home' | 'Projects' | 'Team'>('Home')
  const [clients, setClients] = useState<ClientRow[]>([])
  const [projects, setProjects] = useState<ProjectView[]>([])
  const [team, setTeam] = useState<ProfileRow[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [dialog, setDialog] = useState<'client' | 'project' | null>(null)
  const [projectToAssign, setProjectToAssign] = useState<ProjectView | null>(null)

  const fetchData = useCallback(() => fetchWorkspaceData(client), [client])

  function applyData(data: Awaited<ReturnType<typeof fetchWorkspaceData>>) {
    setClients(data.clients)
    setProjects(data.projects)
    setTeam(data.team)
    setLoadError('')
  }

  useEffect(() => {
    let active = true
    void fetchData().then((data) => {
      if (active) applyData(data)
    }).catch((error: unknown) => {
      if (active) setLoadError(messageFrom(error))
    }).finally(() => {
      if (active) setLoading(false)
    })

    return () => {
      active = false
    }
  }, [fetchData])

  async function refreshData() {
    setLoading(true)
    setLoadError('')
    try {
      applyData(await fetchData())
    } catch (error) {
      setLoadError(messageFrom(error))
    } finally {
      setLoading(false)
    }
  }

  async function createClient(name: string) {
    const { error } = await client.from('clients').insert({ name })
    if (error) throw error
    await refreshData()
  }

  async function createProject(values: NewProject) {
    const projectCode = `SIG-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`
    const { error } = await client.from('projects').insert({
      client_id: values.clientId,
      created_by: userId,
      description: values.description,
      end_date: values.endDate || null,
      name: values.name,
      project_code: projectCode,
      start_date: values.startDate || null,
    })
    if (error) throw error
    await refreshData()
  }

  async function addMembers(projectId: string, userIds: string[]) {
    const { error } = await client.from('project_members').insert(
      userIds.map((memberId) => ({
        assigned_by: userId,
        project_id: projectId,
        user_id: memberId,
      })),
    )
    if (error) throw error
    await refreshData()
  }

  const activeProjects = projects.filter((project) =>
    project.status !== 'closed' && project.status !== 'cancelled',
  )

  return (
    <div className="workspace">
      <header className="topbar">
        <a aria-label="Sigma Ads home" className="brand" href="/">
          <span aria-hidden="true" className="brand-mark">σ</span>
          <span>Sigma Ads</span>
        </a>
        <div className="account-actions">
          <span className="account-name">{displayName}</span>
          <span className="role-badge">Admin</span>
          <button className="button button-quiet" onClick={onSignOut} type="button">Sign out</button>
        </div>
      </header>
      {authError && <p className="workspace-error" role="alert">{authError}</p>}

      <div className="workspace-layout">
        <nav aria-label="Admin navigation" className="side-nav">
          {(['Home', 'Projects', 'Team'] as const).map((item) => (
            <button
              aria-current={page === item ? 'page' : undefined}
              className={`nav-item ${page === item ? 'active' : ''}`}
              key={item}
              onClick={() => setPage(item)}
              type="button"
            >
              {item}
            </button>
          ))}
          <div className="nav-help">
            <strong>Need help?</strong>
            <span>Ask your team Admin</span>
          </div>
        </nav>

        <main className="workspace-content">
          {page === 'Home' && (
            <>
              <PageHeading
                eyebrow="ADMIN HOME"
                subtitle="Your projects and field team."
                title={`Welcome, ${displayName}`}
              />
              <div aria-label="Project summary" className="summary-row">
                <SummaryCard label="Active projects" value={activeProjects.length} />
                <SummaryCard label="Team members" value={team.length} />
              </div>
              <SectionHeading
                action={<button className="text-button" onClick={() => setPage('Projects')} type="button">See all</button>}
                title="Recent projects"
              />
              <ProjectList
                loading={loading}
                onAssign={setProjectToAssign}
                onCreate={() => setDialog(clients.length ? 'project' : 'client')}
                projects={activeProjects.slice(0, 5)}
              />
            </>
          )}

          {page === 'Projects' && (
            <>
              <PageHeading
                action={
                  <div className="heading-actions">
                    <button className="button button-secondary" onClick={() => setDialog('client')} type="button">Add client</button>
                    <button className="button button-primary" onClick={() => setDialog(clients.length ? 'project' : 'client')} type="button">New project</button>
                  </div>
                }
                eyebrow="ADMIN"
                subtitle="Create projects and assign more than one team member."
                title="Projects"
              />
              <ProjectList
                loading={loading}
                onAssign={setProjectToAssign}
                onCreate={() => setDialog(clients.length ? 'project' : 'client')}
                projects={projects}
              />
            </>
          )}

          {page === 'Team' && (
            <>
              <PageHeading
                eyebrow="ADMIN"
                subtitle="Workers appear here after they create an account."
                title="Team"
              />
              {loading ? <LoadingState /> : loadError ? <ErrorPanel message={loadError} onRetry={refreshData} /> : team.length ? (
                <div className="record-list">
                  {team.map((member) => {
                    const assignedProjects = projects.filter((project) =>
                      project.members.some((projectMember) => projectMember.id === member.id),
                    )
                    return (
                      <article className="record-card" key={member.id}>
                        <div>
                          <strong>{member.display_name}</strong>
                          <span>{assignedProjects.length ? assignedProjects.map((project) => project.name).join(', ') : 'No projects assigned'}</span>
                        </div>
                        <span className="role-badge">Worker</span>
                      </article>
                    )
                  })}
                </div>
              ) : (
                <EmptyState title="No Workers yet" detail="When Workers sign up, they will appear here." />
              )}
            </>
          )}

          {loadError && page !== 'Team' && <ErrorPanel message={loadError} onRetry={refreshData} />}
        </main>
      </div>

      {dialog === 'client' && (
        <ClientDialog
          onClose={() => setDialog(null)}
          onSave={async (name) => {
            await createClient(name)
            setDialog('project')
          }}
        />
      )}
      {dialog === 'project' && (
        <ProjectDialog
          clients={clients}
          onClose={() => setDialog(null)}
          onSave={async (values) => {
            await createProject(values)
            setDialog(null)
          }}
        />
      )}
      {projectToAssign && (
        <AssignMembersDialog
          onClose={() => setProjectToAssign(null)}
          onSave={async (userIds) => {
            await addMembers(projectToAssign.id, userIds)
            setProjectToAssign(null)
          }}
          project={projectToAssign}
          team={team}
        />
      )}

      <MobileNav activePage={page} onChange={setPage} />
    </div>
  )
}

function PageHeading({
  action,
  eyebrow,
  subtitle,
  title,
}: {
  action?: React.ReactNode
  eyebrow: string
  subtitle: string
  title: string
}) {
  return (
    <div className="page-heading">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="page-subtitle">{subtitle}</p>
      </div>
      {action}
    </div>
  )
}

function SectionHeading({ action, title }: { action?: React.ReactNode; title: string }) {
  return (
    <div className="section-heading">
      <h2>{title}</h2>
      {action}
    </div>
  )
}

function SummaryCard({ label, value }: { label: string; value: number }) {
  return (
    <article className="summary-card">
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  )
}

function ProjectList({
  loading,
  onAssign,
  onCreate,
  projects,
}: {
  loading: boolean
  onAssign: (project: ProjectView) => void
  onCreate: () => void
  projects: ProjectView[]
}) {
  if (loading) return <LoadingState />
  if (!projects.length) {
    return (
      <EmptyState
        action={<button className="button button-primary" onClick={onCreate} type="button">Create a project</button>}
        detail="Add a client, then create your first project."
        title="No projects yet"
      />
    )
  }

  return (
    <div className="record-list">
      {projects.map((project) => (
        <article className="project-card" key={project.id}>
          <div className="project-heading-row">
            <div>
              <p className="eyebrow">{project.project_code}</p>
              <h2>{project.name}</h2>
              <p className="project-client">{project.clientName}</p>
            </div>
            <span className="status-pill">{readableStatus(project.status)}</span>
          </div>
          {project.description && <p className="project-description">{project.description}</p>}
          <div className="project-members">
            <strong>Team</strong>
            <span>{project.members.length ? project.members.map((member) => member.display_name).join(', ') : 'No Workers assigned'}</span>
          </div>
          <div className="project-card-footer">
            <span>
              {project.start_date ? `Starts ${project.start_date}` : 'Start date not set'}
              {project.end_date ? ` · Due ${project.end_date}` : ''}
            </span>
            {project.status !== 'closed' && project.status !== 'cancelled' && (
              <button className="text-button" onClick={() => onAssign(project)} type="button">Add team members</button>
            )}
          </div>
        </article>
      ))}
    </div>
  )
}

function ClientDialog({
  onClose,
  onSave,
}: {
  onClose: () => void
  onSave: (name: string) => Promise<void>
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    const name = String(new FormData(event.currentTarget).get('name')).trim()

    try {
      await onSave(name)
    } catch (saveError) {
      setError(messageFrom(saveError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog onClose={onClose} title="Add a client">
      <form className="dialog-form" onSubmit={submit}>
        <label>
          <span>Client name</span>
          <input autoFocus maxLength={200} name="name" required />
        </label>
        {error && <p className="form-message form-error" role="alert">{error}</p>}
        <DialogActions busy={busy} onClose={onClose} submitLabel="Save client" />
      </form>
    </Dialog>
  )
}

function ProjectDialog({
  clients,
  onClose,
  onSave,
}: {
  clients: ClientRow[]
  onClose: () => void
  onSave: (values: NewProject) => Promise<void>
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    const form = new FormData(event.currentTarget)

    try {
      await onSave({
        clientId: String(form.get('clientId')),
        description: String(form.get('description')).trim(),
        endDate: String(form.get('endDate')),
        name: String(form.get('name')).trim(),
        startDate: String(form.get('startDate')),
      })
    } catch (saveError) {
      setError(messageFrom(saveError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog onClose={onClose} title="Create a project">
      <form className="dialog-form" onSubmit={submit}>
        <label>
          <span>Project name</span>
          <input autoFocus maxLength={200} name="name" required />
        </label>
        <label>
          <span>Client</span>
          <select defaultValue="" name="clientId" required>
            <option disabled value="">Choose a client</option>
            {clients.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label>
          <span>Short description <small>Optional</small></span>
          <textarea maxLength={2000} name="description" rows={3} />
        </label>
        <div className="form-row">
          <label>
            <span>Start date <small>Optional</small></span>
            <input name="startDate" type="date" />
          </label>
          <label>
            <span>Due date <small>Optional</small></span>
            <input name="endDate" type="date" />
          </label>
        </div>
        {error && <p className="form-message form-error" role="alert">{error}</p>}
        <DialogActions busy={busy} onClose={onClose} submitLabel="Create project" />
      </form>
    </Dialog>
  )
}

function AssignMembersDialog({
  onClose,
  onSave,
  project,
  team,
}: {
  onClose: () => void
  onSave: (userIds: string[]) => Promise<void>
  project: ProjectView
  team: ProfileRow[]
}) {
  const existingIds = new Set(project.members.map((member) => member.id))
  const availableMembers = team.filter((member) => !existingIds.has(member.id))
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedIds.length) {
      setError('Select at least one Worker to add.')
      return
    }
    setBusy(true)
    setError('')
    try {
      await onSave(selectedIds)
    } catch (saveError) {
      setError(messageFrom(saveError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog onClose={onClose} title="Add team members">
      <form className="dialog-form" onSubmit={submit}>
        <p className="dialog-description">{project.name}</p>
        {project.members.length > 0 && (
          <div className="assigned-members">
            <strong>Already assigned</strong>
            <span>{project.members.map((member) => member.display_name).join(', ')}</span>
          </div>
        )}
        {availableMembers.length ? (
          <fieldset className="member-options">
            <legend>Choose Workers to add</legend>
            {availableMembers.map((member) => (
              <label className="checkbox-row" key={member.id}>
                <input
                  checked={selectedIds.includes(member.id)}
                  onChange={(event) => {
                    setSelectedIds((current) => event.target.checked
                      ? [...current, member.id]
                      : current.filter((id) => id !== member.id))
                  }}
                  type="checkbox"
                />
                <span>{member.display_name}</span>
              </label>
            ))}
          </fieldset>
        ) : (
          <p className="form-message">There are no unassigned Workers to add yet.</p>
        )}
        {error && <p className="form-message form-error" role="alert">{error}</p>}
        <DialogActions
          busy={busy}
          onClose={onClose}
          submitDisabled={!availableMembers.length}
          submitLabel="Add selected Workers"
        />
      </form>
    </Dialog>
  )
}

function Dialog({
  children,
  onClose,
  title,
}: {
  children: React.ReactNode
  onClose: () => void
  title: string
}) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section aria-label={title} aria-modal="true" className="dialog-card" role="dialog">
        <div className="dialog-heading">
          <h2>{title}</h2>
          <button aria-label="Close dialog" className="close-button" onClick={onClose} type="button">×</button>
        </div>
        {children}
      </section>
    </div>
  )
}

function DialogActions({
  busy,
  onClose,
  submitDisabled = false,
  submitLabel,
}: {
  busy: boolean
  onClose: () => void
  submitDisabled?: boolean
  submitLabel: string
}) {
  return (
    <div className="dialog-actions">
      <button className="button button-quiet" disabled={busy} onClick={onClose} type="button">Cancel</button>
      <button className="button button-primary" disabled={busy || submitDisabled} type="submit">{busy ? 'Saving…' : submitLabel}</button>
    </div>
  )
}

function EmptyState({
  action,
  detail,
  title,
}: {
  action?: React.ReactNode
  detail: string
  title: string
}) {
  return (
    <section className="empty-state">
      <h2>{title}</h2>
      <p>{detail}</p>
      {action}
    </section>
  )
}

function LoadingState() {
  return <p aria-live="polite" className="loading-state">Loading your workspace…</p>
}

function ErrorPanel({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <section className="error-panel" role="alert">
      <p>{message}</p>
      <button className="button button-secondary" onClick={onRetry} type="button">Try again</button>
    </section>
  )
}

function MobileNav({
  activePage,
  onChange,
}: {
  activePage: 'Home' | 'Projects' | 'Team'
  onChange: (page: 'Home' | 'Projects' | 'Team') => void
}) {
  return (
    <nav aria-label="Admin navigation" className="mobile-nav">
      {(['Home', 'Projects', 'Team'] as const).map((item) => (
        <button
          aria-current={activePage === item ? 'page' : undefined}
          className={activePage === item ? 'active' : ''}
          key={item}
          onClick={() => onChange(item)}
          type="button"
        >
          {item}
        </button>
      ))}
    </nav>
  )
}
