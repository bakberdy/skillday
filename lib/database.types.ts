export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      applications: {
        Row: {
          created_at: string
          id: string
          message: string | null
          status: string
          student_id: string
          task_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message?: string | null
          status?: string
          student_id: string
          task_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string | null
          status?: string
          student_id?: string
          task_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "applications_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "applications_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      deliveries: {
        Row: {
          id: string
          link: string
          note: string | null
          student_id: string
          submitted_at: string
          task_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          link: string
          note?: string | null
          student_id: string
          submitted_at?: string
          task_id: string
        }
        Update: {
          id?: string
          link?: string
          note?: string | null
          student_id?: string
          submitted_at?: string
          task_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "deliveries_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deliveries_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: true
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      feedback: {
        Row: {
          clarity_score: number | null
          confusing: string | null
          created_at: string
          id: string
          suggestions: string | null
          tester_name: string | null
          tester_role: string
          would_pay: boolean | null
          would_use: boolean | null
        }
        ComputedFields: never
        Insert: {
          clarity_score?: number | null
          confusing?: string | null
          created_at?: string
          id?: string
          suggestions?: string | null
          tester_name?: string | null
          tester_role: string
          would_pay?: boolean | null
          would_use?: boolean | null
        }
        Update: {
          clarity_score?: number | null
          confusing?: string | null
          created_at?: string
          id?: string
          suggestions?: string | null
          tester_name?: string | null
          tester_role?: string
          would_pay?: boolean | null
          would_use?: boolean | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          approved: boolean
          availability: string | null
          bio: string | null
          business_name: string | null
          created_at: string
          full_name: string
          id: string
          role: string
          skill_category: string | null
          skill_sample_url: string | null
          telegram_username: string | null
          university: string | null
        }
        ComputedFields: never
        Insert: {
          approved?: boolean
          availability?: string | null
          bio?: string | null
          business_name?: string | null
          created_at?: string
          full_name: string
          id: string
          role: string
          skill_category?: string | null
          skill_sample_url?: string | null
          telegram_username?: string | null
          university?: string | null
        }
        Update: {
          approved?: boolean
          availability?: string | null
          bio?: string | null
          business_name?: string | null
          created_at?: string
          full_name?: string
          id?: string
          role?: string
          skill_category?: string | null
          skill_sample_url?: string | null
          telegram_username?: string | null
          university?: string | null
        }
        Relationships: []
      }
      reviews: {
        Row: {
          accepted_in_scope: boolean
          comment: string | null
          created_at: string
          id: string
          rating: number
          share_permission: boolean
          task_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_in_scope: boolean
          comment?: string | null
          created_at?: string
          id?: string
          rating: number
          share_permission?: boolean
          task_id: string
        }
        Update: {
          accepted_in_scope?: boolean
          comment?: string | null
          created_at?: string
          id?: string
          rating?: number
          share_permission?: boolean
          task_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: true
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      tasks: {
        Row: {
          assigned_student_id: string | null
          business_id: string
          created_at: string
          deadline: string | null
          deliverable: string
          est_hours: number
          fee_percent: number
          id: string
          inputs: string | null
          paid_manually: boolean
          review_criteria: string
          skill_category: string
          status: string
          student_pay_kzt: number
          title: string
        }
        ComputedFields: never
        Insert: {
          assigned_student_id?: string | null
          business_id: string
          created_at?: string
          deadline?: string | null
          deliverable: string
          est_hours: number
          fee_percent?: number
          id?: string
          inputs?: string | null
          paid_manually?: boolean
          review_criteria: string
          skill_category: string
          status?: string
          student_pay_kzt: number
          title: string
        }
        Update: {
          assigned_student_id?: string | null
          business_id?: string
          created_at?: string
          deadline?: string | null
          deliverable?: string
          est_hours?: number
          fee_percent?: number
          id?: string
          inputs?: string | null
          paid_manually?: boolean
          review_criteria?: string
          skill_category?: string
          status?: string
          student_pay_kzt?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_assigned_student_id_fkey"
            columns: ["assigned_student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_application: {
        Args: { p_application_id: string }
        Returns: undefined
      }
      cancel_task: { Args: { p_task_id: string }; Returns: undefined }
      get_completion_record: {
        Args: { p_task_id: string }
        Returns: {
          accepted_in_scope: boolean
          comment: string
          deliverable: string
          est_hours: number
          rating: number
          skill_category: string
          student_name: string
          task_id: string
          title: string
        }[]
      }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_approved_student: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      is_assigned_to_task: { Args: { p_task_id: string }; Returns: boolean }
      owns_task: { Args: { p_task_id: string }; Returns: boolean }
      submit_delivery: {
        Args: { p_link: string; p_note: string; p_task_id: string }
        Returns: undefined
      }
      submit_review: {
        Args: {
          p_accepted_in_scope: boolean
          p_comment: string
          p_rating: number
          p_share_permission: boolean
          p_task_id: string
        }
        Returns: undefined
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
