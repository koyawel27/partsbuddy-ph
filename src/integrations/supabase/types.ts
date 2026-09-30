export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      analytics_events: {
        Row: {
          created_at: string;
          event_type: string;
          id: string;
          part_id: string | null;
          shop_id: string | null;
          viewer_id: string | null;
          facebook_url: string | null;
        };
        Insert: {
          created_at?: string;
          event_type: string;
          id?: string;
          part_id?: string | null;
          shop_id?: string | null;
          viewer_id?: string | null;
          facebook_url?: string | null;
        };
        Update: {
          created_at?: string;
          event_type?: string;
          id?: string;
          part_id?: string | null;
          shop_id?: string | null;
          viewer_id?: string | null;
          facebook_url?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "analytics_events_part_id_fkey";
            columns: ["part_id"];
            isOneToOne: false;
            referencedRelation: "parts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "analytics_events_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: false;
            referencedRelation: "shops";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "analytics_events_viewer_id_fkey";
            columns: ["viewer_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      favorites: {
        Row: {
          created_at: string;
          id: string;
          shop_id: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          shop_id: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          shop_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "favorites_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: false;
            referencedRelation: "shops";
            referencedColumns: ["id"];
          },
        ];
      };
      featured_listings: {
        Row: {
          created_at: string;
          ends_at: string;
          id: string;
          is_active: boolean;
          part_id: string;
          shop_id: string;
          starts_at: string;
        };
        Insert: {
          created_at?: string;
          ends_at: string;
          id?: string;
          is_active?: boolean;
          part_id: string;
          shop_id: string;
          starts_at?: string;
        };
        Update: {
          created_at?: string;
          ends_at?: string;
          id?: string;
          is_active?: boolean;
          part_id?: string;
          shop_id?: string;
          starts_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "featured_listings_part_id_fkey";
            columns: ["part_id"];
            isOneToOne: false;
            referencedRelation: "parts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "featured_listings_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: false;
            referencedRelation: "shops";
            referencedColumns: ["id"];
          },
        ];
      };
      notifications: {
        Row: {
          body: string;
          created_at: string;
          id: string;
          is_read: boolean;
          metadata: Json;
          title: string;
          type: string;
          user_id: string;
        };
        Insert: {
          body: string;
          created_at?: string;
          id?: string;
          is_read?: boolean;
          metadata?: Json;
          title: string;
          type: string;
          user_id: string;
        };
        Update: {
          body?: string;
          created_at?: string;
          id?: string;
          is_read?: boolean;
          metadata?: Json;
          title?: string;
          type?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      parts: {
        Row: {
          brand: string | null;
          category: string;
          compatible_models: string[];
          condition: string;
          created_at: string;
          description: string | null;
          id: string;
          is_available: boolean;
          low_stock_threshold: number;
          name: string;
          photo_urls: string[];
          price: number;
          quantity: number;
          search_vector: unknown;
          shop_id: string;
          updated_at: string;
        };
        Insert: {
          brand?: string | null;
          category: string;
          compatible_models?: string[];
          condition?: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          is_available?: boolean;
          low_stock_threshold?: number;
          name: string;
          photo_urls?: string[];
          price: number;
          quantity?: number;
          search_vector?: unknown;
          shop_id: string;
          updated_at?: string;
        };
        Update: {
          brand?: string | null;
          category?: string;
          compatible_models?: string[];
          condition?: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          is_available?: boolean;
          low_stock_threshold?: number;
          name?: string;
          photo_urls?: string[];
          price?: number;
          quantity?: number;
          search_vector?: unknown;
          shop_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "parts_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: false;
            referencedRelation: "shops";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          barangay: string | null;
          city_municipality: string | null;
          created_at: string;
          full_name: string;
          id: string;
          is_active: boolean;
          low_stock_notifications: boolean;
          notification_prefs: Json;
          phone: string | null;
          province: string | null;
          role: string;
          role_finalized: boolean;
          updated_at: string;
        };
        Insert: {
          avatar_url?: string | null;
          barangay?: string | null;
          city_municipality?: string | null;
          created_at?: string;
          full_name: string;
          id: string;
          is_active?: boolean;
          low_stock_notifications?: boolean;
          notification_prefs?: Json;
          phone?: string | null;
          province?: string | null;
          role: string;
          role_finalized?: boolean;
          updated_at?: string;
        };
        Update: {
          avatar_url?: string | null;
          barangay?: string | null;
          city_municipality?: string | null;
          created_at?: string;
          full_name?: string;
          id?: string;
          is_active?: boolean;
          low_stock_notifications?: boolean;
          notification_prefs?: Json;
          phone?: string | null;
          province?: string | null;
          role?: string;
          role_finalized?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      shops: {
        Row: {
          address: string;
          created_at: string;
          description: string | null;
          id: string;
          is_active: boolean;
          is_verified: boolean;
          latitude: number | null;
          location: unknown;
          logo_url: string | null;
          longitude: number | null;
          name: string;
          operating_hours: Json;
          owner_id: string;
          phone: string | null;
          subscription_tier: string;
          updated_at: string;
          viber_number: string | null;
        };
        Insert: {
          address: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          is_verified?: boolean;
          latitude?: number | null;
          location?: unknown;
          logo_url?: string | null;
          longitude?: number | null;
          name: string;
          operating_hours?: Json;
          owner_id: string;
          phone?: string | null;
          subscription_tier?: string;
          updated_at?: string;
          viber_number?: string | null;
        };
        Update: {
          address?: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          is_active?: boolean;
          is_verified?: boolean;
          latitude?: number | null;
          location?: unknown;
          logo_url?: string | null;
          longitude?: number | null;
          name?: string;
          operating_hours?: Json;
          owner_id?: string;
          phone?: string | null;
          subscription_tier?: string;
          updated_at?: string;
          viber_number?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "shops_owner_id_fkey";
            columns: ["owner_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      subscriptions: {
        Row: {
          cancel_at_period_end: boolean;
          created_at: string;
          current_period_end: string | null;
          id: string;
          shop_id: string;
          started_at: string;
          status: string;
          stripe_customer_id: string | null;
          stripe_subscription_id: string | null;
          tier: string;
          updated_at: string;
        };
        Insert: {
          cancel_at_period_end?: boolean;
          created_at?: string;
          current_period_end?: string | null;
          id?: string;
          shop_id: string;
          started_at?: string;
          status?: string;
          stripe_customer_id?: string | null;
          stripe_subscription_id?: string | null;
          tier?: string;
          updated_at?: string;
        };
        Update: {
          cancel_at_period_end?: boolean;
          created_at?: string;
          current_period_end?: string | null;
          id?: string;
          shop_id?: string;
          started_at?: string;
          status?: string;
          stripe_customer_id?: string | null;
          stripe_subscription_id?: string | null;
          tier?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "subscriptions_shop_id_fkey";
            columns: ["shop_id"];
            isOneToOne: true;
            referencedRelation: "shops";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      current_user_is_active: { Args: never; Returns: boolean };
      deactivate_my_account: { Args: never; Returns: undefined };
      reactivate_my_account: { Args: never; Returns: undefined };
      finalize_google_signup_role: { Args: { p_role: string }; Returns: string };
      get_shop_analytics: {
        Args: { p_period?: string; p_shop_id: string };
        Returns: Json;
      };
      search_parts_nearby: {
        Args: {
          category_filter?: string;
          condition_filter?: string;
          max_price?: number;
          min_price?: number;
          page_number?: number;
          page_size?: number;
          radius_km?: number;
          search_query?: string;
          sort_by?: string;
          user_lat?: number;
          user_lng?: number;
        };
        Returns: {
          distance_km: number;
          is_featured: boolean;
          part_brand: string;
          part_category: string;
          part_compatible_models: string[];
          part_condition: string;
          part_created_at: string;
          part_description: string;
          part_id: string;
          part_name: string;
          part_photo_urls: string[];
          part_price: number;
          part_quantity: number;
          shop_address: string;
          shop_id: string;
          shop_is_verified: boolean;
          shop_latitude: number;
          shop_logo_url: string;
          shop_longitude: number;
          shop_name: string;
          shop_phone: string;
          shop_tier: string;
          shop_viber_number: string;
        }[];
      };
      simulate_demo_cancel_subscription: { Args: never; Returns: undefined };
      simulate_demo_premium_upgrade: { Args: never; Returns: Json };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
