export type AppRole = 'admin' | 'worker'

export type ProjectStatus =
  | 'new'
  | 'survey'
  | 'quotation'
  | 'approval'
  | 'po_received'
  | 'production'
  | 'ready_for_installation'
  | 'installation_in_progress'
  | 'installation_completed'
  | 'final_billing'
  | 'payment_pending'
  | 'closed'
  | 'on_hold'
  | 'cancelled'
  | 'partially_completed'

type Table<Row, Insert, Update = Partial<Insert>> = {
  Row: Row
  Insert: Insert
  Update: Update
  Relationships: []
}

export type Database = {
  public: {
    Tables: {
      profiles: Table<
        {
          id: string
          display_name: string
          role: AppRole
          created_at: string
          updated_at: string
        },
        {
          id: string
          display_name?: string
          role?: AppRole
          created_at?: string
          updated_at?: string
        }
      >
      clients: Table<
        {
          id: string
          name: string
          contact_name: string | null
          email: string | null
          phone: string | null
          gstin: string | null
          created_at: string
          updated_at: string
        },
        {
          id?: string
          name: string
          contact_name?: string | null
          email?: string | null
          phone?: string | null
          gstin?: string | null
          created_at?: string
          updated_at?: string
        }
      >
      projects: Table<
        {
          id: string
          project_code: string
          client_id: string
          name: string
          description: string
          status: ProjectStatus
          start_date: string | null
          end_date: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        },
        {
          id?: string
          project_code: string
          client_id: string
          name: string
          description?: string
          status?: ProjectStatus
          start_date?: string | null
          end_date?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
      >
      project_members: Table<
        {
          project_id: string
          user_id: string
          assigned_by: string | null
          assigned_at: string
        },
        {
          project_id: string
          user_id: string
          assigned_by?: string | null
          assigned_at?: string
        }
      >
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: {
      app_role: AppRole
      project_status: ProjectStatus
    }
    CompositeTypes: Record<string, never>
  }
}
