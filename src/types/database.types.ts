export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      event_theme_settings: {
        Row: {
          id: number;
          active_theme: string;
          effects_enabled: boolean;
          cursor_enabled: boolean;
          version: number;
          updated_at: string;
        };
        Insert: {
          id?: number;
          active_theme?: string;
          effects_enabled?: boolean;
          cursor_enabled?: boolean;
          version?: number;
          updated_at?: string;
        };
        Update: {
          id?: number;
          active_theme?: string;
          effects_enabled?: boolean;
          cursor_enabled?: boolean;
          version?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      answer_options: {
        Row: {
          content: string;
          id: string;
          position: number;
          question_id: string;
        };
        ComputedFields: never;
        Insert: {
          content: string;
          id?: string;
          position: number;
          question_id: string;
        };
        Update: {
          content?: string;
          id?: string;
          position?: number;
          question_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'answer_options_question_id_fkey';
            columns: ['question_id'];
            isOneToOne: false;
            referencedRelation: 'questions';
            referencedColumns: ['id'];
          },
        ];
      };
      attempt_answers: {
        Row: {
          attempt_id: string;
          option_id: string;
          question_id: string;
          quiz_id: string;
        };
        ComputedFields: never;
        Insert: {
          attempt_id: string;
          option_id: string;
          question_id: string;
          quiz_id: string;
        };
        Update: {
          attempt_id?: string;
          option_id?: string;
          question_id?: string;
          quiz_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'attempt_answers_attempt_id_quiz_id_fkey';
            columns: ['attempt_id', 'quiz_id'];
            isOneToOne: false;
            referencedRelation: 'quiz_attempts';
            referencedColumns: ['id', 'quiz_id'];
          },
          {
            foreignKeyName: 'attempt_answers_option_id_question_id_fkey';
            columns: ['option_id', 'question_id'];
            isOneToOne: false;
            referencedRelation: 'answer_options';
            referencedColumns: ['id', 'question_id'];
          },
          {
            foreignKeyName: 'attempt_answers_question_id_quiz_id_fkey';
            columns: ['question_id', 'quiz_id'];
            isOneToOne: false;
            referencedRelation: 'questions';
            referencedColumns: ['id', 'quiz_id'];
          },
        ];
      };
      categories: {
        Row: {
          created_at: string;
          id: string;
          name: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          name: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          name?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      course_reviews: {
        Row: {
          admin_id: string;
          course_id: string;
          decided_at: string;
          decision: string;
          reason: string | null;
          review_round: number;
        };
        ComputedFields: never;
        Insert: {
          admin_id: string;
          course_id: string;
          decided_at?: string;
          decision: string;
          reason?: string | null;
          review_round: number;
        };
        Update: {
          admin_id?: string;
          course_id?: string;
          decided_at?: string;
          decision?: string;
          reason?: string | null;
          review_round?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'course_reviews_admin_id_fkey';
            columns: ['admin_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'course_reviews_course_id_fkey';
            columns: ['course_id'];
            isOneToOne: false;
            referencedRelation: 'courses';
            referencedColumns: ['id'];
          },
        ];
      };
      courses: {
        Row: {
          category_id: string | null;
          created_at: string;
          description: string | null;
          id: string;
          instructor_id: string;
          level: Database['public']['Enums']['course_level'] | null;
          published_at: string | null;
          rejection_reason: string | null;
          review_round: number;
          status: Database['public']['Enums']['course_status'];
          submitted_at: string | null;
          thumbnail_url: string | null;
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          category_id?: string | null;
          created_at?: string;
          description?: string | null;
          id?: string;
          instructor_id: string;
          level?: Database['public']['Enums']['course_level'] | null;
          published_at?: string | null;
          rejection_reason?: string | null;
          review_round?: number;
          status?: Database['public']['Enums']['course_status'];
          submitted_at?: string | null;
          thumbnail_url?: string | null;
          title: string;
          updated_at?: string;
        };
        Update: {
          category_id?: string | null;
          created_at?: string;
          description?: string | null;
          id?: string;
          instructor_id?: string;
          level?: Database['public']['Enums']['course_level'] | null;
          published_at?: string | null;
          rejection_reason?: string | null;
          review_round?: number;
          status?: Database['public']['Enums']['course_status'];
          submitted_at?: string | null;
          thumbnail_url?: string | null;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'courses_category_id_fkey';
            columns: ['category_id'];
            isOneToOne: false;
            referencedRelation: 'categories';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'courses_instructor_id_fkey';
            columns: ['instructor_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      enrollments: {
        Row: {
          course_id: string;
          enrolled_at: string;
          id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          course_id: string;
          enrolled_at?: string;
          id?: string;
          user_id: string;
        };
        Update: {
          course_id?: string;
          enrolled_at?: string;
          id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'enrollments_course_id_fkey';
            columns: ['course_id'];
            isOneToOne: false;
            referencedRelation: 'courses';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'enrollments_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      lesson_progress: {
        Row: {
          completed_at: string;
          course_id: string;
          enrollment_id: string;
          lesson_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          completed_at?: string;
          course_id: string;
          enrollment_id: string;
          lesson_id: string;
          user_id: string;
        };
        Update: {
          completed_at?: string;
          course_id?: string;
          enrollment_id?: string;
          lesson_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'lesson_progress_enrollment_id_user_id_course_id_fkey';
            columns: ['enrollment_id', 'user_id', 'course_id'];
            isOneToOne: false;
            referencedRelation: 'enrollments';
            referencedColumns: ['id', 'user_id', 'course_id'];
          },
          {
            foreignKeyName: 'lesson_progress_lesson_id_course_id_fkey';
            columns: ['lesson_id', 'course_id'];
            isOneToOne: false;
            referencedRelation: 'lessons';
            referencedColumns: ['id', 'course_id'];
          },
        ];
      };
      lessons: {
        Row: {
          captions_path: string | null;
          content: string | null;
          course_id: string;
          duration_seconds: number;
          id: string;
          position: number;
          section_id: string;
          title: string;
          video_path: string | null;
        };
        ComputedFields: never;
        Insert: {
          captions_path?: string | null;
          content?: string | null;
          course_id: string;
          duration_seconds?: number;
          id?: string;
          position: number;
          section_id: string;
          title: string;
          video_path?: string | null;
        };
        Update: {
          captions_path?: string | null;
          content?: string | null;
          course_id?: string;
          duration_seconds?: number;
          id?: string;
          position?: number;
          section_id?: string;
          title?: string;
          video_path?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'lessons_section_id_course_id_fkey';
            columns: ['section_id', 'course_id'];
            isOneToOne: false;
            referencedRelation: 'sections';
            referencedColumns: ['id', 'course_id'];
          },
        ];
      };
      profiles: {
        Row: {
          account_status: Database['public']['Enums']['account_status'];
          avatar_url: string | null;
          avatar_path: string | null;
          cover_path: string | null;
          created_at: string;
          full_name: string;
          id: string;
          role: Database['public']['Enums']['app_role'];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          account_status?: Database['public']['Enums']['account_status'];
          avatar_url?: string | null;
          avatar_path?: string | null;
          cover_path?: string | null;
          created_at?: string;
          full_name: string;
          id: string;
          role?: Database['public']['Enums']['app_role'];
          updated_at?: string;
        };
        Update: {
          account_status?: Database['public']['Enums']['account_status'];
          avatar_url?: string | null;
          avatar_path?: string | null;
          cover_path?: string | null;
          created_at?: string;
          full_name?: string;
          id?: string;
          role?: Database['public']['Enums']['app_role'];
          updated_at?: string;
        };
        Relationships: [];
      };
      questions: {
        Row: {
          content: string;
          id: string;
          position: number;
          quiz_id: string;
        };
        ComputedFields: never;
        Insert: {
          content: string;
          id?: string;
          position: number;
          quiz_id: string;
        };
        Update: {
          content?: string;
          id?: string;
          position?: number;
          quiz_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'questions_quiz_id_fkey';
            columns: ['quiz_id'];
            isOneToOne: false;
            referencedRelation: 'quizzes';
            referencedColumns: ['id'];
          },
        ];
      };
      quiz_attempts: {
        Row: {
          course_id: string;
          enrollment_id: string;
          id: string;
          passed: boolean;
          passing_score: number;
          quiz_id: string;
          score: number;
          submission_id: string;
          submitted_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          course_id: string;
          enrollment_id: string;
          id?: string;
          passed: boolean;
          passing_score: number;
          quiz_id: string;
          score: number;
          submission_id: string;
          submitted_at?: string;
          user_id: string;
        };
        Update: {
          course_id?: string;
          enrollment_id?: string;
          id?: string;
          passed?: boolean;
          passing_score?: number;
          quiz_id?: string;
          score?: number;
          submission_id?: string;
          submitted_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'quiz_attempts_enrollment_id_user_id_course_id_fkey';
            columns: ['enrollment_id', 'user_id', 'course_id'];
            isOneToOne: false;
            referencedRelation: 'enrollments';
            referencedColumns: ['id', 'user_id', 'course_id'];
          },
          {
            foreignKeyName: 'quiz_attempts_quiz_id_course_id_fkey';
            columns: ['quiz_id', 'course_id'];
            isOneToOne: false;
            referencedRelation: 'quizzes';
            referencedColumns: ['id', 'course_id'];
          },
        ];
      };
      quizzes: {
        Row: {
          course_id: string;
          id: string;
          passing_score: number;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          course_id: string;
          id?: string;
          passing_score: number;
          title: string;
        };
        Update: {
          course_id?: string;
          id?: string;
          passing_score?: number;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'quizzes_course_id_fkey';
            columns: ['course_id'];
            isOneToOne: true;
            referencedRelation: 'courses';
            referencedColumns: ['id'];
          },
        ];
      };
      sections: {
        Row: {
          course_id: string;
          id: string;
          position: number;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          course_id: string;
          id?: string;
          position: number;
          title: string;
        };
        Update: {
          course_id?: string;
          id?: string;
          position?: number;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'sections_course_id_fkey';
            columns: ['course_id'];
            isOneToOne: false;
            referencedRelation: 'courses';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      set_event_theme: {
        Args: { p_theme: string; p_expected_version: number };
        Returns: Database['public']['Tables']['event_theme_settings']['Row'];
      };
      archive_course: { Args: { p_course_id: string }; Returns: Json };
      complete_lesson: {
        Args: { p_course_id: string; p_lesson_id: string };
        Returns: Json;
      };
      create_course: {
        Args: {
          p_category_id?: string;
          p_description?: string;
          p_level?: Database['public']['Enums']['course_level'];
          p_thumbnail_url?: string;
          p_title: string;
        };
        Returns: Json;
      };
      decide_course_review: {
        Args: {
          p_course_id: string;
          p_decision: string;
          p_reason?: string;
          p_review_round: number;
        };
        Returns: Json;
      };
      decide_admin_registration: {
        Args: { p_user_id: string; p_decision: string };
        Returns: Json;
      };
      delete_category: { Args: { p_category_id: string }; Returns: Json };
      delete_course_quiz: { Args: { p_course_id: string }; Returns: Json };
      delete_draft_course: { Args: { p_course_id: string }; Returns: Json };
      delete_lesson: {
        Args: {
          p_course_id: string;
          p_lesson_id: string;
          p_section_id: string;
        };
        Returns: Json;
      };
      delete_section: {
        Args: { p_course_id: string; p_section_id: string };
        Returns: Json;
      };
      enroll_in_course: { Args: { p_course_id: string }; Returns: Json };
      get_admin_dashboard: { Args: Record<PropertyKey, never>; Returns: Json };
      get_course_review: { Args: { p_course_id: string }; Returns: Json };
      get_editable_quiz: { Args: { p_course_id: string }; Returns: Json };
      get_instructor_dashboard: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      get_learning_lesson: {
        Args: { p_course_id: string; p_lesson_id: string };
        Returns: Json;
      };
      get_lesson_media_paths: {
        Args: { p_course_id: string; p_lesson_id: string };
        Returns: Json;
      };
      get_my_enrollment: { Args: { p_course_id: string }; Returns: Json };
      get_my_profile: { Args: Record<PropertyKey, never>; Returns: Json };
      commit_verified_avatar: {
        Args: { p_actor: string; p_path: string };
        Returns: Json;
      };
      get_my_profile_details: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      save_my_profile_details: {
        Args: {
          p_role: Database['public']['Enums']['app_role'];
          p_display_name: string;
          p_details: Json;
        };
        Returns: Json;
      };
      set_my_profile_media: {
        Args: { p_kind: string; p_path?: string };
        Returns: Json;
      };
      get_my_result: { Args: { p_attempt_id: string }; Returns: Json };
      get_owned_course: { Args: { p_course_id: string }; Returns: Json };
      get_public_course: { Args: { p_course_id: string }; Returns: Json };
      get_quiz_for_student: { Args: { p_quiz_id: string }; Returns: Json };
      get_student_dashboard: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      list_admin_categories: {
        Args: { p_page?: number; p_page_size?: number };
        Returns: Json;
      };
      list_authoring_categories: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      list_course_attempts: {
        Args: {
          p_course_id: string;
          p_learner_id?: string;
          p_page?: number;
          p_page_size?: number;
        };
        Returns: Json;
      };
      list_course_learners: {
        Args: { p_course_id: string; p_page?: number; p_page_size?: number };
        Returns: Json;
      };
      list_my_courses: {
        Args: { p_page?: number; p_page_size?: number };
        Returns: Json;
      };
      list_my_results: {
        Args: { p_page?: number; p_page_size?: number };
        Returns: Json;
      };
      list_owned_courses: {
        Args: {
          p_page?: number;
          p_page_size?: number;
          p_q?: string;
          p_sort?: string;
          p_status?: Database['public']['Enums']['course_status'];
        };
        Returns: Json;
      };
      list_public_categories: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      list_public_courses: {
        Args: {
          p_category_id?: string;
          p_level?: Database['public']['Enums']['course_level'];
          p_page?: number;
          p_page_size?: number;
          p_q?: string;
          p_sort?: string;
        };
        Returns: Json;
      };
      list_review_courses: {
        Args: {
          p_page?: number;
          p_page_size?: number;
          p_status?: Database['public']['Enums']['course_status'];
        };
        Returns: Json;
      };
      list_users: {
        Args: {
          p_page?: number;
          p_page_size?: number;
          p_q?: string;
          p_role?: Database['public']['Enums']['app_role'];
        };
        Returns: Json;
      };
      list_admin_registration_requests: {
        Args: { p_page?: number; p_page_size?: number };
        Returns: Json;
      };
      reorder_lessons: {
        Args: { p_course_id: string; p_ids: string[]; p_section_id: string };
        Returns: string[];
      };
      reorder_sections: {
        Args: { p_course_id: string; p_ids: string[] };
        Returns: string[];
      };
      save_category: {
        Args: { p_category_id?: string; p_name: string };
        Returns: Json;
      };
      save_course_quiz: {
        Args: {
          p_course_id: string;
          p_passing_score: number;
          p_questions: Json;
          p_title: string;
        };
        Returns: Json;
      };
      save_lesson: {
        Args: {
          p_captions_path?: string;
          p_course_id: string;
          p_duration_seconds: number;
          p_lesson_id?: string;
          p_section_id: string;
          p_text?: string;
          p_title: string;
          p_video_path?: string;
        };
        Returns: Json;
      };
      save_lesson_content: {
        Args: {
          p_course_id: string;
          p_section_id: string;
          p_title: string;
          p_duration_seconds: number;
          p_lesson_id?: string;
          p_text?: string;
          p_video_path?: string;
          p_captions_path?: string;
          p_youtube_id?: string;
          p_reference_links?: Json;
          p_attachments?: Json;
        };
        Returns: Json;
      };
      save_section: {
        Args: { p_course_id: string; p_section_id?: string; p_title: string };
        Returns: Json;
      };
      set_account_status: {
        Args: {
          p_status: Database['public']['Enums']['account_status'];
          p_user_id: string;
        };
        Returns: Json;
      };
      set_instructor_access: {
        Args: { p_enabled: boolean; p_user_id: string };
        Returns: Json;
      };
      submit_course_for_review: {
        Args: { p_course_id: string };
        Returns: Json;
      };
      submit_quiz: {
        Args: { p_answers: Json; p_quiz_id: string; p_submission_id: string };
        Returns: Json;
      };
      update_course: {
        Args: { p_course_id: string; p_patch: Json };
        Returns: Json;
      };
      update_my_profile: { Args: { p_display_name: string }; Returns: Json };
    };
    Enums: {
      account_status: 'active' | 'blocked';
      app_role: 'student' | 'instructor' | 'admin';
      course_level: 'beginner' | 'intermediate' | 'advanced';
      course_status:
        'draft' | 'pending_review' | 'published' | 'rejected' | 'archived';
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  'public'
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] &
        DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] &
        DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema['CompositeTypes']
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      account_status: ['active', 'blocked'],
      app_role: ['student', 'instructor', 'admin'],
      course_level: ['beginner', 'intermediate', 'advanced'],
      course_status: [
        'draft',
        'pending_review',
        'published',
        'rejected',
        'archived',
      ],
    },
  },
} as const;
