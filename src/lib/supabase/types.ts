export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      campaign_actions: {
        Row: {
          id: string
          campaign_id: string
          content: string
          action_type: string
          created_at: string
        }
        Insert: {
          id?: string
          campaign_id: string
          content: string
          action_type?: string
          created_at?: string
        }
        Update: {
          id?: string
          campaign_id?: string
          content?: string
          action_type?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_actions_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      campaigns: {
        Row: {
          category: string
          created_at: string
          created_by: string | null
          id: string
          name: string
          notes: string | null
          status: string | null
          success_method: string | null
          target_count: number | null
          type: string | null
          updated_at: string
          wave_number: number | null
        }
        Insert: {
          category?: string
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
          notes?: string | null
          status?: string | null
          success_method?: string | null
          target_count?: number | null
          type?: string | null
          updated_at?: string
          wave_number?: number | null
        }
        Update: {
          category?: string
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
          notes?: string | null
          status?: string | null
          success_method?: string | null
          target_count?: number | null
          type?: string | null
          updated_at?: string
          wave_number?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "campaigns_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      clients: {
        Row: {
          communication_link: string | null
          company_email: string | null
          created_at: string
          entreprise_id: string | null
          id: string
          last_contact_date: string | null
          name: string
          notes: string | null
          preferred_network: string | null
          status: string
          type: string | null
          updated_at: string
          website: string | null
        }
        Insert: {
          communication_link?: string | null
          company_email?: string | null
          created_at?: string
          entreprise_id?: string | null
          id?: string
          last_contact_date?: string | null
          name: string
          notes?: string | null
          preferred_network?: string | null
          status?: string
          type?: string | null
          updated_at?: string
          website?: string | null
        }
        Update: {
          communication_link?: string | null
          company_email?: string | null
          created_at?: string
          entreprise_id?: string | null
          id?: string
          last_contact_date?: string | null
          name?: string
          notes?: string | null
          preferred_network?: string | null
          status?: string
          type?: string | null
          updated_at?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "clients_entreprise_id_fkey"
            columns: ["entreprise_id"]
            isOneToOne: false
            referencedRelation: "entreprises"
            referencedColumns: ["id"]
          },
        ]
      }
      collaborations: {
        Row: {
          commission_rate: number | null
          created_at: string
          id: string
          project_id: string | null
          role: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          commission_rate?: number | null
          created_at?: string
          id?: string
          project_id?: string | null
          role?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          commission_rate?: number | null
          created_at?: string
          id?: string
          project_id?: string | null
          role?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "collaborations_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collaborations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      contacts: {
        Row: {
          client_id: string | null
          created_at: string
          email: string
          first_name: string
          id: string
          is_portal_linked: boolean | null
          last_name: string | null
          name: string | null
          phone: string | null
          role: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          client_id?: string | null
          created_at?: string
          email: string
          first_name: string
          id?: string
          is_portal_linked?: boolean | null
          last_name?: string | null
          name?: string | null
          phone?: string | null
          role?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          client_id?: string | null
          created_at?: string
          email?: string
          first_name?: string
          id?: string
          is_portal_linked?: boolean | null
          last_name?: string | null
          name?: string | null
          phone?: string | null
          role?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contacts_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      entreprises: {
        Row: {
          address: string | null
          created_at: string
          email: string | null
          id: string
          name: string
          notes: string | null
          phone: string | null
          siret: string | null
          type: string | null
          updated_at: string
          website: string | null
        }
        Insert: {
          address?: string | null
          created_at?: string
          email?: string | null
          id?: string
          name: string
          notes?: string | null
          phone?: string | null
          siret?: string | null
          type?: string | null
          updated_at?: string
          website?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string
          email?: string | null
          id?: string
          name?: string
          notes?: string | null
          phone?: string | null
          siret?: string | null
          type?: string | null
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      finances: {
        Row: {
          amount: number
          client_id: string | null
          commission_fee: number | null
          commission_receiver_id: string | null
          created_at: string
          id: string
          issued_at: string | null
          issued_by: string | null
          paid_at: string | null
          project_id: string | null
          status: string
          type: string | null
          updated_at: string
        }
        Insert: {
          amount: number
          client_id?: string | null
          commission_fee?: number | null
          commission_receiver_id?: string | null
          created_at?: string
          id?: string
          issued_at?: string | null
          issued_by?: string | null
          paid_at?: string | null
          project_id?: string | null
          status?: string
          type?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          client_id?: string | null
          commission_fee?: number | null
          commission_receiver_id?: string | null
          created_at?: string
          id?: string
          issued_at?: string | null
          issued_by?: string | null
          paid_at?: string | null
          project_id?: string | null
          status?: string
          type?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "finances_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "finances_commission_receiver_id_fkey"
            columns: ["commission_receiver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "finances_issued_by_fkey"
            columns: ["issued_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "finances_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_requests: {
        Row: {
          budget_range: string | null
          company: string | null
          contact_name: string
          created_at: string
          description: string | null
          email: string
          id: string
          project_type: string | null
          reference_links: string | null
          timeline: string | null
        }
        Insert: {
          budget_range?: string | null
          company?: string | null
          contact_name: string
          created_at?: string
          description?: string | null
          email: string
          id?: string
          project_type?: string | null
          reference_links?: string | null
          timeline?: string | null
        }
        Update: {
          budget_range?: string | null
          company?: string | null
          contact_name?: string
          created_at?: string
          description?: string | null
          email?: string
          id?: string
          project_type?: string | null
          reference_links?: string | null
          timeline?: string | null
        }
        Relationships: []
      }
      marketplace_offers: {
        Row: {
          id: string
          title: string
          description: string | null
          budget_range: string | null
          skills_needed: string[]
          offer_type: string
          project_id: string | null
          created_by: string | null
          duration_estimate: string | null
          remote_ok: boolean
          commission_rate: number | null
          status: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          budget_range?: string | null
          skills_needed?: string[]
          offer_type?: string
          project_id?: string | null
          created_by?: string | null
          duration_estimate?: string | null
          remote_ok?: boolean
          commission_rate?: number | null
          status?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          budget_range?: string | null
          skills_needed?: string[]
          offer_type?: string
          project_id?: string | null
          created_by?: string | null
          duration_estimate?: string | null
          remote_ok?: boolean
          commission_rate?: number | null
          status?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_offers_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketplace_offers_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      offer_applications: {
        Row: {
          id: string
          offer_id: string
          user_id: string
          message: string | null
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          offer_id: string
          user_id: string
          message?: string | null
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          offer_id?: string
          user_id?: string
          message?: string | null
          status?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "offer_applications_offer_id_fkey"
            columns: ["offer_id"]
            isOneToOne: false
            referencedRelation: "marketplace_offers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "offer_applications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          role: string
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          role?: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
      projects: {
        Row: {
          billing_type: string | null
          bucket: string | null
          budget: number | null
          client_id: string | null
          created_at: string
          id: string
          is_collaborative: boolean | null
          is_saas: boolean | null
          mep_date: string | null
          mvp_date: string | null
          name: string
          owner_id: string | null
          status: string
          type: string | null
          updated_at: string
        }
        Insert: {
          billing_type?: string | null
          bucket?: string | null
          budget?: number | null
          client_id?: string | null
          created_at?: string
          id?: string
          is_collaborative?: boolean | null
          is_saas?: boolean | null
          mep_date?: string | null
          mvp_date?: string | null
          name: string
          owner_id?: string | null
          status?: string
          type?: string | null
          updated_at?: string
        }
        Update: {
          billing_type?: string | null
          bucket?: string | null
          budget?: number | null
          client_id?: string | null
          created_at?: string
          id?: string
          is_collaborative?: boolean | null
          is_saas?: boolean | null
          mep_date?: string | null
          mvp_date?: string | null
          name?: string
          owner_id?: string | null
          status?: string
          type?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      prospects: {
        Row: {
          campaign_id: string | null
          company: string | null
          converted_to_client_id: string | null
          converted_to_project_id: string | null
          created_at: string
          email: string | null
          estimated_budget: string | null
          follow_up_date: string | null
          id: string
          name: string
          notes: string | null
          source: string | null
          status: string
          updated_at: string
        }
        Insert: {
          campaign_id?: string | null
          company?: string | null
          converted_to_client_id?: string | null
          converted_to_project_id?: string | null
          created_at?: string
          email?: string | null
          estimated_budget?: string | null
          follow_up_date?: string | null
          id?: string
          name: string
          notes?: string | null
          source?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          campaign_id?: string | null
          company?: string | null
          converted_to_client_id?: string | null
          converted_to_project_id?: string | null
          created_at?: string
          email?: string | null
          estimated_budget?: string | null
          follow_up_date?: string | null
          id?: string
          name?: string
          notes?: string | null
          source?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "prospects_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prospects_converted_to_client_id_fkey"
            columns: ["converted_to_client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prospects_converted_to_project_id_fkey"
            columns: ["converted_to_project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      side_projects: {
        Row: {
          business_model: string | null
          context: string | null
          created_at: string
          id: string
          idea: string | null
          links: Json | null
          name: string
          niche: string | null
          owner_id: string | null
          priority: string
          stack: string[] | null
          type: string | null
          updated_at: string
        }
        Insert: {
          business_model?: string | null
          context?: string | null
          created_at?: string
          id?: string
          idea?: string | null
          links?: Json | null
          name: string
          niche?: string | null
          owner_id?: string | null
          priority?: string
          stack?: string[] | null
          type?: string | null
          updated_at?: string
        }
        Update: {
          business_model?: string | null
          context?: string | null
          created_at?: string
          id?: string
          idea?: string | null
          links?: Json | null
          name?: string
          niche?: string | null
          owner_id?: string | null
          priority?: string
          stack?: string[] | null
          type?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "side_projects_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tasks: {
        Row: {
          assigned_to: string | null
          created_at: string
          deadline: string | null
          estimated_hours: number | null
          id: string
          name: string
          priority: string
          project_id: string | null
          real_hours: number | null
          status: string
          ticket_id: string | null
          updated_at: string
        }
        Insert: {
          assigned_to?: string | null
          created_at?: string
          deadline?: string | null
          estimated_hours?: number | null
          id?: string
          name: string
          priority?: string
          project_id?: string | null
          real_hours?: number | null
          status?: string
          ticket_id?: string | null
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          created_at?: string
          deadline?: string | null
          estimated_hours?: number | null
          id?: string
          name?: string
          priority?: string
          project_id?: string | null
          real_hours?: number | null
          status?: string
          ticket_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      tickets: {
        Row: {
          assigned_to: string | null
          attachment_url: string | null
          client_id: string | null
          contact_id: string | null
          created_at: string
          description: string | null
          id: string
          priority: string
          project_id: string | null
          scope: string | null
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          assigned_to?: string | null
          attachment_url?: string | null
          client_id?: string | null
          contact_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          priority?: string
          project_id?: string | null
          scope?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          attachment_url?: string | null
          client_id?: string | null
          contact_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          priority?: string
          project_id?: string | null
          scope?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tickets_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tickets_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tickets_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tickets_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      is_project_member: {
        Args: { proj_id: string; user_id: string }
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const

