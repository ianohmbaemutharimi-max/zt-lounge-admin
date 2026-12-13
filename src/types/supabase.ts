export type UserRole = "super_admin" | "admin" | "content_manager";

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
section_types: {
        Row: {
          key: string
          name: string
          description: string | null
          display_order: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          key: string
          name: string
          description?: string | null
          display_order?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          key?: string
          name?: string
          description?: string | null
          display_order?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      testimonials: {
        Row: {
          is_visible: boolean
          author_photo_url: string | null
          comment: string
          created_at: string
          customer_name: string
          external_id: string
          external_url: string | null
          id: string
          is_featured: boolean
          last_synced_at: string | null
          rating: number
          reviewed_at: string | null
          source: string
          updated_at: string
        }
        Insert: {
          is_visible?: boolean
          author_photo_url?: string | null
          comment: string
          created_at?: string
          customer_name: string
          external_id?: string
          external_url?: string | null
          id?: string
          is_featured?: boolean
          last_synced_at?: string | null
          rating: number
          reviewed_at?: string | null
          source?: string
          updated_at?: string
        }
        Update: {
          is_visible?: boolean
          author_photo_url?: string | null
          comment?: string
          created_at?: string
          customer_name?: string
          external_id?: string
          external_url?: string | null
          id?: string
          is_featured?: boolean
          last_synced_at?: string | null
          rating?: number
          reviewed_at?: string | null
          source?: string
          updated_at?: string
        }
        Relationships: []
      }
      website_pages: {
        Row: {
          id: string
          slug: string
          name: string
          description: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          slug: string
          name: string
          description?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          slug?: string
          name?: string
          description?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      customer_memberships: {
        Row: {
          id: string
          customer_id: string
          plan_id: string
          member_number: string
          status: string
          registered_at: string
          expires_at: string | null
          annual_price_snapshot: number
          registration_fee_snapshot: number
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          customer_id: string
          plan_id: string
          member_number?: string
          status?: string
          registered_at?: string
          expires_at?: string
          annual_price_snapshot?: number
          registration_fee_snapshot?: number
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          customer_id?: string
          plan_id?: string
          member_number?: string
          status?: string
          registered_at?: string
          expires_at?: string
          annual_price_snapshot?: number
          registration_fee_snapshot?: number
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_memberships_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_memberships_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "membership_plans"
            referencedColumns: ["id"]
          }
        ]
      }
      membership_plans: {
        Row: {
          id: string
          name: string
          description: string | null
          duration_months: number
          annual_price: number
          registration_fee: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          duration_months?: number
          annual_price?: number
          registration_fee?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          duration_months?: number
          annual_price?: number
          registration_fee?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
service_categories: {
        Row: {
          id: string
          name: string
          description: string | null
          display_order: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          display_order?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          display_order?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      service_card_types: {
        Row: {
          id: string
          name: string
          description: string | null
          display_order: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          display_order?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          display_order?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      services: {
        Row: {
          alt_text: string | null
          category_id: string | null
          created_at: string
          created_by: string | null
          description: string | null
          display_order: number
          duration_minutes: number | null
          href: string | null
          id: string
          image_url: string | null
          icon: string | null
          featured: boolean
          is_active: boolean
          media_id: string | null
          name: string
          page_id: string | null
          page_scope: string | null
          price: number | null
          service_card_type_id: string
          slug: string
          tag: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          alt_text?: string | null
          category_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          display_order?: number
          duration_minutes?: number | null
          href?: string | null
          id?: string
          image_url?: string | null
          icon?: string | null
          featured?: boolean
          is_active?: boolean
          media_id?: string | null
          name: string
          page_id?: string | null
          page_scope?: string | null
          price?: number | null
          service_card_type_id: string
          slug: string
          tag?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          alt_text?: string | null
          category_id?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          display_order?: number
          duration_minutes?: number | null
          href?: string | null
          id?: string
          image_url?: string | null
          icon?: string | null
          featured?: boolean
          is_active?: boolean
          media_id?: string | null
          name?: string
          page_id?: string | null
          page_scope?: string | null
          price?: number | null
          service_card_type_id?: string
          slug?: string
          tag?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "services_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "services_service_card_type_id_fkey"
            columns: ["service_card_type_id"]
            isOneToOne: false
            referencedRelation: "service_card_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "services_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "website_pages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "services_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          }
        ]
      }
      staff: {
        Row: {
          created_at: string
          email: string | null
          full_name: string
          id: string
          is_active: boolean
          phone: string | null
          role: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          full_name: string
          id?: string
          is_active?: boolean
          phone?: string | null
          role: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          is_active?: boolean
          phone?: string | null
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
page_sections: {
        Row: {
          id: string
          page_id: string
          section_type: string
          title: string | null
          content: string | null
          display_order: number | null
          is_active: boolean | null
          created_at: string | null
          updated_at: string | null
          config: Json | null
          anchor: string | null
        }
        Insert: {
          id?: string
          page_id: string
          section_type: string
          title?: string | null
          content?: string | null
          display_order?: number | null
          is_active?: boolean | null
          created_at?: string
          updated_at?: string
          config?: Json | null
          anchor?: string | null
        }
        Update: {
          id?: string
          page_id?: string
          section_type?: string
          title?: string | null
          content?: string | null
          display_order?: number | null
          is_active?: boolean | null
          created_at?: string
          updated_at?: string
          config?: Json | null
          anchor?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "page_sections_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "website_pages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "page_sections_section_type_fkey"
            columns: ["section_type"]
            isOneToOne: false
            referencedRelation: "section_types"
            referencedColumns: ["key"]
          }
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string
          id: string
          is_active: boolean
          phone: string | null
          role_id: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name: string
          id: string
          is_active?: boolean
          phone?: string | null
          role_id: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string
          id?: string
          is_active?: boolean
          phone?: string | null
          role_id?: string
          user_id?: string
        }
        Relationships: []
      }
      room_layouts: {
        Row: {
          id: string
          page_id: string
          layout_name: string
          capacity_min: number | null
          capacity_max: number | null
          description: string | null
          icon_class: string | null
          display_order: number | null
          is_active: boolean | null
          created_at: string | null
          updated_at: string | null
        }
        Insert: {
          id?: string
          page_id: string
          layout_name: string
          capacity_min?: number | null
          capacity_max?: number | null
          description?: string | null
          icon_class?: string | null
          display_order?: number | null
          is_active?: boolean | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          page_id?: string
          layout_name?: string
          capacity_min?: number | null
          capacity_max?: number | null
          description?: string | null
          icon_class?: string | null
          display_order?: number | null
          is_active?: boolean | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "room_layouts_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "website_pages"
            referencedColumns: ["id"]
          }
        ]
      }
media_assets: {
        Row: {
          id: string
          storage_path: string
          storage_type: string
          file_name: string
          file_size: number | null
          mime_type: string
          width: number | null
          height: number | null
          duration: number | null
          alt_text: string | null
          is_public: boolean
          created_at: string
          updated_at: string
          uploaded_by: string | null
        }
        Insert: {
          id?: string
          storage_path: string
          storage_type: string
          file_name: string
          file_size?: number | null
          mime_type: string
          width?: number | null
          height?: number | null
          duration?: number | null
          alt_text?: string | null
          is_public?: boolean
          created_at?: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Update: {
          id?: string
          storage_path?: string
          storage_type?: string
          file_name?: string
          file_size?: number | null
          mime_type?: string
          width?: number | null
          height?: number | null
          duration?: number | null
          alt_text?: string | null
          is_public?: boolean
          created_at?: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Relationships: []
      }
      menu_categories: {
        Row: {
          id: string
          name: string
          description: string | null
          display_order: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          display_order?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          display_order?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      menu_items: {
        Row: {
          id: string
          category_id: string | null
          name: string
          description: string | null
          price: number | null
          display_order: number
          is_available: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          category_id?: string | null
          name: string
          description?: string | null
          price?: number | null
          display_order?: number
          is_available?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          category_id?: string | null
          name?: string
          description?: string | null
          price?: number | null
          display_order?: number
          is_available?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          booking_id: string | null
          created_at: string
          id: string
          is_read: boolean
          message: string
          profile_id: string | null
          read_at: string | null
          title: string
          type: string
        }
        Insert: {
          booking_id?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          profile_id?: string | null
          read_at?: string | null
          title: string
          type: string
        }
        Update: {
          booking_id?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          profile_id?: string | null
          read_at?: string | null
          title?: string
          type?: string
        }
        Relationships: []
      }
bookings: {
        Row: {
          booking_date: string
          booking_number: string
          created_at: string
          created_by: string | null
          customer_id: string | null
          end_time: string
          guests: number
          guest_email: string | null
          guest_name: string | null
          guest_phone: string | null
          guest_id: string | null
          notes: string | null
          profile_id: string | null
          service_category_id: string | null
          source_page_id: string | null
          start_time: string
          status: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          booking_date: string
          booking_number: string
          created_at?: string
          created_by?: string | null
          customer_id?: string | null
          end_time: string
          guests?: number
          id?: string
          guest_email?: string | null
          guest_name?: string | null
          guest_phone?: string | null
          guest_id?: string | null
          notes?: string | null
          profile_id?: string | null
          service_category_id?: string | null
          source_page_id?: string | null
          start_time: string
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          booking_date?: string
          booking_number?: string
          created_at?: string
          created_by?: string | null
          customer_id?: string | null
          end_time?: string
          guests?: number
          id?: string
          guest_email?: string | null
          guest_name?: string | null
          guest_phone?: string | null
          guest_id?: string | null
          notes?: string | null
          profile_id?: string | null
          service_category_id?: string | null
          source_page_id?: string | null
          start_time?: string
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      customers: {
        Row: {
          created_at: string
          email: string | null
          full_name: string
          id: string
          is_active: boolean
          phone: string
          phone_normalized: string | null
          source: string
          updated_at: string
          visit_count: number
        }
        Insert: {
          created_at?: string
          email?: string | null
          full_name: string
          id?: string
          is_active?: boolean
          phone: string
          phone_normalized?: string | null
          source?: string
          updated_at?: string
          visit_count?: number
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          is_active?: boolean
          phone?: string
          phone_normalized?: string | null
          source?: string
          updated_at?: string
          visit_count?: number
        }
        Relationships: []
      }
booking_notes: {
        Row: {
          author_id: string | null
          booking_id: string
          created_at: string
          id: string
          is_active: boolean
          note: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          booking_id: string
          created_at?: string
          id?: string
          is_active?: boolean
          note: string
        }
        Update: {
          author_id?: string | null
          booking_id?: string
          created_at?: string
          id?: string
          is_active?: boolean
          note?: string
        }
        Relationships: []
      }
      business_settings: {
        Row: {
          address: string | null
          address_region: string | null
          city: string | null
          country: string | null
          created_at: string
          currency: string | null
          email: string | null
          facebook: string | null
          favicon_media_id: string | null
          google_maps_url: string | null
          google_reviews_api_key: string | null
          google_reviews_url: string | null
          id: string
          instagram: string | null
          latitude: number | null
          logo_light_media_id: string | null
          logo_media_id: string | null
          logo_url: string | null
          longitude: number | null
          opening_hours: string | null
          phone: string | null
          postal_code: string | null
          tagline: string | null
          updated_at: string
          whatsapp: string | null
        }
        Insert: {
          address?: string | null
          address_region?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          currency?: string | null
          email?: string | null
          facebook?: string | null
          favicon_media_id?: string | null
          google_maps_url?: string | null
          google_reviews_url?: string | null
          id?: string
          instagram?: string | null
          latitude?: number | null
          logo_light_media_id?: string | null
          logo_media_id?: string | null
          logo_url?: string | null
          longitude?: number | null
          opening_hours?: string | null
          phone?: string | null
          postal_code?: string | null
          tagline?: string | null
          updated_at?: string
          whatsapp?: string | null
        }
        Update: {
          address?: string | null
          address_region?: string | null
          city?: string | null
          country?: string | null
          created_at?: string
          currency?: string | null
          email?: string | null
          facebook?: string | null
          favicon_media_id?: string | null
          google_maps_url?: string | null
          google_reviews_url?: string | null
          id?: string
          instagram?: string | null
          latitude?: number | null
          logo_light_media_id?: string | null
          logo_media_id?: string | null
          logo_url?: string | null
          longitude?: number | null
          opening_hours?: string | null
          phone?: string | null
          postal_code?: string | null
          tagline?: string | null
          updated_at?: string
          whatsapp?: string | null
        }
        Relationships: []
      }
booking_customer_reconciliation_audit: {
        Row: {
          cancelled_count: number | null
          customer_id: string | null
          full_name: string | null
          id: string
          pending_count: number | null
          phone: string | null
          source: string | null
          successful_count: number | null
          total_bookings: number | null
        }
        ComputedFields: never
        Insert: {
          cancelled_count?: number | null
          customer_id?: string | null
          full_name?: string | null
          id?: string
          pending_count?: number | null
          phone?: string | null
          source?: string | null
          successful_count?: number | null
          total_bookings?: number | null
        }
        Update: {
          cancelled_count?: number | null
          customer_id?: string | null
          full_name?: string | null
          id?: string
          pending_count?: number | null
          phone?: string | null
          source?: string | null
          successful_count?: number | null
          total_bookings?: number | null
        }
        Relationships: []
      }
activity_logs: {
        Row: {
          action: string
          created_at: string
          details: string | null
          id: string
          ip_address: string | null
          new_data: Json | null
          old_data: Json | null
          profile_id: string | null
          record_id: string | null
          table_name: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          details?: string | null
          id?: string
          ip_address?: string | null
          new_data?: Json | null
          old_data?: Json | null
          profile_id?: string | null
          record_id?: string | null
          table_name?: string | null
          user_agent?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          details?: string | null
          id?: string
          ip_address?: string | null
          new_data?: Json | null
          old_data?: Json | null
          profile_id?: string | null
          record_id?: string | null
          table_name?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activity_logs_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
  public: {
    Tables: {
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: {
      media_type: [
        "hero",
        "gallery",
        "branding",
        "service",
        "testimonial",
        "promotion",
        "menu",
        "seo",
        "feature",
        "general"
      ]
    }
    CompositeTypes: Record<string, never>
  }
}

export type TablesInsert<TableName extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][TableName]["Insert"]
export type TablesUpdate<TableName extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][TableName]["Update"]
export type Enums<EnumName extends keyof Database["public"]["Enums"]> = Database["public"]["Enums"][EnumName]
export type CompositeTypes<CompositeTypeName extends keyof Database["public"]["CompositeTypes"]> = Database["public"]["CompositeTypes"][CompositeTypeName]