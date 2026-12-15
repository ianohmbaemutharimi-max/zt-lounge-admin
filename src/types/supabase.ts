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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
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
          },
        ]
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
        Relationships: [
          {
            foreignKeyName: "booking_notes_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_notes_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_services: {
        Row: {
          booking_id: string
          created_at: string
          id: string
          is_active: boolean
          quantity: number
          service_category_id: string
          total_price: number
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          created_at?: string
          id?: string
          is_active?: boolean
          quantity?: number
          service_category_id: string
          total_price?: number
          unit_price?: number
        }
        Update: {
          booking_id?: string
          created_at?: string
          id?: string
          is_active?: boolean
          quantity?: number
          service_category_id?: string
          total_price?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "booking_services_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_services_service_category_id_fkey"
            columns: ["service_category_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          booking_date: string
          booking_number: string
          created_at: string
          created_by: string | null
          customer_id: string | null
          end_time: string
          guest_id: string
          guests: number
          id: string
          notes: string | null
          profile_id: string | null
          service_category_id: string | null
          special_requests: string | null
          start_time: string
          status: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          booking_date: string
          booking_number: string
          created_at?: string
          created_by?: string | null
          customer_id?: string | null
          end_time: string
          guest_id: string
          guests?: number
          id?: string
          notes?: string | null
          profile_id?: string | null
          service_category_id?: string | null
          special_requests?: string | null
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
          guest_id?: string
          guests?: number
          id?: string
          notes?: string | null
          profile_id?: string | null
          service_category_id?: string | null
          special_requests?: string | null
          start_time?: string
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "guests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_service_category_id_fkey"
            columns: ["service_category_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      branding: {
        Row: {
          accent_color: string | null
          brand_name: string
          color_palette: Json | null
          color_usage_rules: string | null
          created_at: string | null
          created_by: string | null
          font_config: Json | null
          id: string
          is_active: boolean | null
          logo_usage_rules: string | null
          mission: string | null
          primary_color: string | null
          primary_font: string | null
          secondary_color: string | null
          secondary_font: string | null
          social_media_assets: Json | null
          tagline: string | null
          typography_rules: string | null
          updated_at: string | null
          updated_by: string | null
          version: string | null
          vision: string | null
        }
        ComputedFields: never
        Insert: {
          accent_color?: string | null
          brand_name: string
          color_palette?: Json | null
          color_usage_rules?: string | null
          created_at?: string | null
          created_by?: string | null
          font_config?: Json | null
          id?: string
          is_active?: boolean | null
          logo_usage_rules?: string | null
          mission?: string | null
          primary_color?: string | null
          primary_font?: string | null
          secondary_color?: string | null
          secondary_font?: string | null
          social_media_assets?: Json | null
          tagline?: string | null
          typography_rules?: string | null
          updated_at?: string | null
          updated_by?: string | null
          version?: string | null
          vision?: string | null
        }
        Update: {
          accent_color?: string | null
          brand_name?: string
          color_palette?: Json | null
          color_usage_rules?: string | null
          created_at?: string | null
          created_by?: string | null
          font_config?: Json | null
          id?: string
          is_active?: boolean | null
          logo_usage_rules?: string | null
          mission?: string | null
          primary_color?: string | null
          primary_font?: string | null
          secondary_color?: string | null
          secondary_font?: string | null
          social_media_assets?: Json | null
          tagline?: string | null
          typography_rules?: string | null
          updated_at?: string | null
          updated_by?: string | null
          version?: string | null
          vision?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "branding_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "branding_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      branding_asset_types: {
        Row: {
          category: string
          created_at: string | null
          description: string | null
          display_order: number | null
          id: string
          is_active: boolean | null
          name: string
          slug: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          name: string
          slug: string
          updated_at?: string | null
        }
        Update: {
          category?: string
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          name?: string
          slug?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      branding_assets: {
        Row: {
          asset_type_id: string
          branding_id: string
          created_at: string | null
          id: string
          is_active: boolean | null
          media_id: string | null
          name: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          asset_type_id: string
          branding_id: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          media_id?: string | null
          name?: string | null
          updated_at?: string | null
        }
        Update: {
          asset_type_id?: string
          branding_id?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          media_id?: string | null
          name?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "branding_assets_asset_type_id_fkey"
            columns: ["asset_type_id"]
            isOneToOne: false
            referencedRelation: "branding_asset_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "branding_assets_branding_id_fkey"
            columns: ["branding_id"]
            isOneToOne: false
            referencedRelation: "branding"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "branding_assets_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "branding_assets_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets_view"
            referencedColumns: ["id"]
          },
        ]
      }
      business_settings: {
        Row: {
          about_text: string | null
          address: string | null
          address_line: string | null
          address_region: string | null
          business_name: string | null
          city: string | null
          country: string | null
          created_at: string | null
          created_by: string | null
          email: string | null
          facebook: string | null
          favicon_media_id: string | null
          footer_blurb: string | null
          google_maps_url: string | null
          google_reviews_url: string | null
          id: string
          instagram: string | null
          latitude: number | null
          logo_media_id: string | null
          logo_url: string | null
          longitude: number | null
          opening_hours: Json | null
          phone: string | null
          postal_code: string | null
          price_range: string | null
          resolved_favicon_url: string | null
          resolved_logo_url: string | null
          tagline: string | null
          tiktok: string | null
          twitter: string | null
          updated_at: string | null
          updated_by: string | null
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          about_text?: string | null
          address?: string | null
          address_line?: string | null
          address_region?: string | null
          business_name?: string | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          created_by?: string | null
          email?: string | null
          facebook?: string | null
          favicon_media_id?: string | null
          footer_blurb?: string | null
          google_maps_url?: string | null
          google_reviews_url?: string | null
          id?: string
          instagram?: string | null
          latitude?: number | null
          logo_media_id?: string | null
          logo_url?: string | null
          longitude?: number | null
          opening_hours?: Json | null
          phone?: string | null
          postal_code?: string | null
          price_range?: string | null
          resolved_favicon_url?: string | null
          resolved_logo_url?: string | null
          tagline?: string | null
          tiktok?: string | null
          twitter?: string | null
          updated_at?: string | null
          updated_by?: string | null
          whatsapp?: string | null
        }
        Update: {
          about_text?: string | null
          address?: string | null
          address_line?: string | null
          address_region?: string | null
          business_name?: string | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          created_by?: string | null
          email?: string | null
          facebook?: string | null
          favicon_media_id?: string | null
          footer_blurb?: string | null
          google_maps_url?: string | null
          google_reviews_url?: string | null
          id?: string
          instagram?: string | null
          latitude?: number | null
          logo_media_id?: string | null
          logo_url?: string | null
          longitude?: number | null
          opening_hours?: Json | null
          phone?: string | null
          postal_code?: string | null
          price_range?: string | null
          resolved_favicon_url?: string | null
          resolved_logo_url?: string | null
          tagline?: string | null
          tiktok?: string | null
          twitter?: string | null
          updated_at?: string | null
          updated_by?: string | null
          whatsapp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "business_settings_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_settings_favicon_media_id_fkey"
            columns: ["favicon_media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_settings_favicon_media_id_fkey"
            columns: ["favicon_media_id"]
            isOneToOne: false
            referencedRelation: "media_assets_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_settings_logo_media_id_fkey"
            columns: ["logo_media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_settings_logo_media_id_fkey"
            columns: ["logo_media_id"]
            isOneToOne: false
            referencedRelation: "media_assets_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          phone: string | null
          replied_at: string | null
          status: string
          subject: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          phone?: string | null
          replied_at?: string | null
          status?: string
          subject: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          phone?: string | null
          replied_at?: string | null
          status?: string
          subject?: string
          updated_at?: string
        }
        Relationships: []
      }
      cross_sell_items: {
        Row: {
          created_at: string | null
          cta_text: string | null
          description: string | null
          display_order: number | null
          id: string
          is_active: boolean | null
          source_page_id: string
          target_page_id: string
          target_url: string | null
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          cta_text?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          source_page_id: string
          target_page_id: string
          target_url?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          cta_text?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          source_page_id?: string
          target_page_id?: string
          target_url?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cross_sell_items_source_page_id_fkey"
            columns: ["source_page_id"]
            isOneToOne: false
            referencedRelation: "website_pages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cross_sell_items_target_page_id_fkey"
            columns: ["target_page_id"]
            isOneToOne: false
            referencedRelation: "website_pages"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_memberships: {
        Row: {
          annual_price_snapshot: number
          created_at: string
          customer_id: string
          expires_at: string
          id: string
          member_number: string
          notes: string | null
          plan_id: string
          registered_at: string
          registration_fee_snapshot: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          annual_price_snapshot: number
          created_at?: string
          customer_id: string
          expires_at: string
          id?: string
          member_number?: string
          notes?: string | null
          plan_id: string
          registered_at?: string
          registration_fee_snapshot: number
          status?: string
          updated_at?: string
        }
        Update: {
          annual_price_snapshot?: number
          created_at?: string
          customer_id?: string
          expires_at?: string
          id?: string
          member_number?: string
          notes?: string | null
          plan_id?: string
          registered_at?: string
          registration_fee_snapshot?: number
          status?: string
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
          },
        ]
      }
      customers: {
        Row: {
          created_at: string
          created_by: string | null
          email: string | null
          full_name: string
          id: string
          is_active: boolean
          phone: string
          phone_key: string | null
          phone_normalized: string | null
          source: string
          updated_at: string
          visit_count: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          email?: string | null
          full_name: string
          id?: string
          is_active?: boolean
          phone: string
          phone_key?: never
          phone_normalized?: never
          source?: string
          updated_at?: string
          visit_count?: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          email?: string | null
          full_name?: string
          id?: string
          is_active?: boolean
          phone?: string
          phone_key?: never
          phone_normalized?: never
          source?: string
          updated_at?: string
          visit_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "customers_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      faqs: {
        Row: {
          answer: string
          created_at: string
          display_order: number
          id: string
          is_active: boolean
          page_id: string
          question: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          created_at?: string
          display_order?: number
          id?: string
          is_active?: boolean
          page_id: string
          question: string
          updated_at?: string
        }
        Update: {
          answer?: string
          created_at?: string
          display_order?: number
          id?: string
          is_active?: boolean
          page_id?: string
          question?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "faqs_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "website_pages"
            referencedColumns: ["id"]
          },
        ]
      }
      gallery: {
        Row: {
          category: string | null
          category_id: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          display_order: number | null
          id: string
          is_active: boolean | null
          is_featured: boolean | null
          media_id: string
          page_id: string
          show_in_gallery_page: boolean | null
          title: string | null
          updated_at: string | null
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          category_id?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          is_featured?: boolean | null
          media_id: string
          page_id: string
          show_in_gallery_page?: boolean | null
          title?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          category?: string | null
          category_id?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          is_featured?: boolean | null
          media_id?: string
          page_id?: string
          show_in_gallery_page?: boolean | null
          title?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "gallery_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gallery_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gallery_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gallery_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gallery_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "website_pages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gallery_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      gallery_teasers: {
        Row: {
          category_id: string | null
          created_at: string
          display_order: number
          id: string
          is_active: boolean
          media_id: string
          page_id: string
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          created_at?: string
          display_order?: number
          id?: string
          is_active?: boolean
          media_id: string
          page_id: string
          title?: string | null
          updated_at?: string
        }
        Update: {
          category_id?: string | null
          created_at?: string
          display_order?: number
          id?: string
          is_active?: boolean
          media_id?: string
          page_id?: string
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gallery_teasers_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gallery_teasers_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gallery_teasers_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gallery_teasers_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "website_pages"
            referencedColumns: ["id"]
          },
        ]
      }
      guests: {
        Row: {
          created_at: string
          customer_id: string | null
          email: string | null
          first_seen_at: string
          full_name: string
          id: string
          last_seen_at: string
          phone: string
          phone_key: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_id?: string | null
          email?: string | null
          first_seen_at?: string
          full_name: string
          id?: string
          last_seen_at?: string
          phone: string
          phone_key?: never
          updated_at?: string
        }
        Update: {
          created_at?: string
          customer_id?: string | null
          email?: string | null
          first_seen_at?: string
          full_name?: string
          id?: string
          last_seen_at?: string
          phone?: string
          phone_key?: never
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "guests_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      hero_slides: {
        Row: {
          alt_text: string | null
          badge: string | null
          buttons: string | null
          created_at: string | null
          created_by: string | null
          cta_link: string | null
          cta_text: string | null
          display_order: number | null
          highlight: string | null
          id: string
          is_active: boolean | null
          media_id: string | null
          page_id: string
          subtitle: string | null
          title: string | null
          updated_at: string | null
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          alt_text?: string | null
          badge?: string | null
          buttons?: string | null
          created_at?: string | null
          created_by?: string | null
          cta_link?: string | null
          cta_text?: string | null
          display_order?: number | null
          highlight?: string | null
          id?: string
          is_active?: boolean | null
          media_id?: string | null
          page_id: string
          subtitle?: string | null
          title?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          alt_text?: string | null
          badge?: string | null
          buttons?: string | null
          created_at?: string | null
          created_by?: string | null
          cta_link?: string | null
          cta_text?: string | null
          display_order?: number | null
          highlight?: string | null
          id?: string
          is_active?: boolean | null
          media_id?: string | null
          page_id?: string
          subtitle?: string | null
          title?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hero_slides_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hero_slides_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hero_slides_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hero_slides_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "website_pages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hero_slides_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      info_cards: {
        Row: {
          alt_text: string | null
          created_at: string
          created_by: string | null
          description: string | null
          display_order: number
          featured: boolean
          icon: string | null
          id: string
          image_url: string | null
          is_active: boolean
          media_id: string | null
          name: string
          page_id: string
          service_card_type_id: string
          service_category_id: string
          service_id: string
          slug: string
          tag: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          alt_text?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          display_order: number
          featured?: boolean
          icon?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          media_id?: string | null
          name: string
          page_id: string
          service_card_type_id: string
          service_category_id: string
          service_id: string
          slug: string
          tag?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          alt_text?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          display_order?: number
          featured?: boolean
          icon?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          media_id?: string | null
          name?: string
          page_id?: string
          service_card_type_id?: string
          service_category_id?: string
          service_id?: string
          slug?: string
          tag?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "info_cards_category_type_fkey"
            columns: ["service_category_id", "service_card_type_id"]
            isOneToOne: false
            referencedRelation: "service_category_card_types"
            referencedColumns: ["category_id", "service_card_type_id"]
          },
          {
            foreignKeyName: "info_cards_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "info_cards_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "info_cards_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "info_cards_page_category_fkey"
            columns: ["page_id", "service_category_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["page_id", "id"]
          },
          {
            foreignKeyName: "info_cards_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "website_pages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "info_cards_service_card_type_id_fkey"
            columns: ["service_card_type_id"]
            isOneToOne: false
            referencedRelation: "service_card_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "info_cards_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: true
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "info_cards_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      invitations: {
        Row: {
          accepted_at: string | null
          created_at: string
          email: string
          expires_at: string
          id: string
          profile_id: string | null
          role_id: string
          status: string
          token_hash: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          created_at?: string
          email: string
          expires_at: string
          id?: string
          profile_id?: string | null
          role_id: string
          status?: string
          token_hash: string
          updated_at?: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          profile_id?: string | null
          role_id?: string
          status?: string
          token_hash?: string
          updated_at?: string
        }
        Relationships: []
      }
      media_assets: {
        Row: {
          alt_text: string | null
          category: string | null
          content_hash: string
          created_at: string | null
          created_by: string | null
          display_id: number
          file_name: string | null
          file_size: number | null
          height: number | null
          id: string
          is_active: boolean
          media_type: Database["public"]["Enums"]["media_type"] | null
          mime_type: string | null
          page_id: string
          public_url: string
          updated_at: string | null
          updated_by: string | null
          width: number | null
        }
        ComputedFields: never
        Insert: {
          alt_text?: string | null
          category?: string | null
          content_hash: string
          created_at?: string | null
          created_by?: string | null
          display_id?: number
          file_name?: string | null
          file_size?: number | null
          height?: number | null
          id?: string
          is_active?: boolean
          media_type?: Database["public"]["Enums"]["media_type"] | null
          mime_type?: string | null
          page_id: string
          public_url: string
          updated_at?: string | null
          updated_by?: string | null
          width?: number | null
        }
        Update: {
          alt_text?: string | null
          category?: string | null
          content_hash?: string
          created_at?: string | null
          created_by?: string | null
          display_id?: number
          file_name?: string | null
          file_size?: number | null
          height?: number | null
          id?: string
          is_active?: boolean
          media_type?: Database["public"]["Enums"]["media_type"] | null
          mime_type?: string | null
          page_id?: string
          public_url?: string
          updated_at?: string | null
          updated_by?: string | null
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "media_assets_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "media_assets_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "website_pages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "media_assets_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      membership_disclaimers: {
        Row: {
          category_key: string
          created_at: string | null
          description: string
          id: string
          is_active: boolean | null
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category_key: string
          created_at?: string | null
          description: string
          id?: string
          is_active?: boolean | null
          title: string
          updated_at?: string | null
        }
        Update: {
          category_key?: string
          created_at?: string | null
          description?: string
          id?: string
          is_active?: boolean | null
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      membership_plan_benefits: {
        Row: {
          created_at: string
          description: string
          display_order: number
          id: string
          is_active: boolean
          plan_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          display_order?: number
          id?: string
          is_active?: boolean
          plan_id: string
        }
        Update: {
          created_at?: string
          description?: string
          display_order?: number
          id?: string
          is_active?: boolean
          plan_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "membership_plan_benefits_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "membership_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      membership_plans: {
        Row: {
          annual_price: number
          created_at: string
          description: string | null
          display_order: number
          id: string
          is_active: boolean
          name: string
          registration_fee: number
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          annual_price?: number
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          is_active?: boolean
          name: string
          registration_fee?: number
          slug: string
          updated_at?: string
        }
        Update: {
          annual_price?: number
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          is_active?: boolean
          name?: string
          registration_fee?: number
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      menu_categories: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          display_order: number
          id: string
          is_active: boolean
          name: string
          page_id: string
          slug: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          display_order?: number
          id?: string
          is_active?: boolean
          name: string
          page_id: string
          slug?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          display_order?: number
          id?: string
          is_active?: boolean
          name?: string
          page_id?: string
          slug?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "menu_categories_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "menu_categories_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "website_pages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "menu_categories_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      menu_items: {
        Row: {
          category_id: string
          created_at: string | null
          created_by: string | null
          description: string | null
          display_order: number | null
          id: string
          is_active: boolean | null
          is_featured: boolean | null
          is_sample: boolean
          media_id: string | null
          name: string
          page_id: string
          price: number | null
          updated_at: string | null
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          category_id: string
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          is_featured?: boolean | null
          is_sample?: boolean
          media_id?: string | null
          name: string
          page_id: string
          price?: number | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          category_id?: string
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          is_featured?: boolean | null
          is_sample?: boolean
          media_id?: string | null
          name?: string
          page_id?: string
          price?: number | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_menu_items_category_id"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "menu_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "menu_items_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "menu_items_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "menu_items_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "menu_items_page_category_fkey"
            columns: ["page_id", "category_id"]
            isOneToOne: false
            referencedRelation: "menu_categories"
            referencedColumns: ["page_id", "id"]
          },
          {
            foreignKeyName: "menu_items_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "website_pages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "menu_items_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      nav_cards: {
        Row: {
          alt_text: string | null
          anchor: string | null
          created_at: string
          created_by: string | null
          description: string | null
          display_order: number
          featured: boolean
          href: string
          icon: string | null
          id: string
          image_url: string | null
          is_active: boolean
          media_id: string | null
          name: string
          page_id: string
          service_card_type_id: string
          service_category_id: string
          service_id: string
          slug: string
          tag: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          alt_text?: string | null
          anchor?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          display_order: number
          featured?: boolean
          href: string
          icon?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          media_id?: string | null
          name: string
          page_id: string
          service_card_type_id: string
          service_category_id: string
          service_id: string
          slug: string
          tag?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          alt_text?: string | null
          anchor?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          display_order?: number
          featured?: boolean
          href?: string
          icon?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          media_id?: string | null
          name?: string
          page_id?: string
          service_card_type_id?: string
          service_category_id?: string
          service_id?: string
          slug?: string
          tag?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "nav_cards_category_type_fkey"
            columns: ["service_category_id", "service_card_type_id"]
            isOneToOne: false
            referencedRelation: "service_category_card_types"
            referencedColumns: ["category_id", "service_card_type_id"]
          },
          {
            foreignKeyName: "nav_cards_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "nav_cards_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "nav_cards_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "nav_cards_page_category_fkey"
            columns: ["page_id", "service_category_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["page_id", "id"]
          },
          {
            foreignKeyName: "nav_cards_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "website_pages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "nav_cards_service_card_type_id_fkey"
            columns: ["service_card_type_id"]
            isOneToOne: false
            referencedRelation: "service_card_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "nav_cards_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: true
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "nav_cards_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          booking_id: string | null
          created_at: string
          id: string
          is_read: boolean
          message: string
          profile_id: string | null
          title: string
          type: string
        }
        ComputedFields: never
        Insert: {
          booking_id?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          profile_id?: string | null
          title: string
          type?: string
        }
        Update: {
          booking_id?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          profile_id?: string | null
          title?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      package_cards: {
        Row: {
          alt_text: string | null
          created_at: string
          created_by: string | null
          currency: string
          description: string | null
          display_order: number
          featured: boolean
          icon: string | null
          id: string
          image_url: string | null
          is_active: boolean
          legacy_charge_id: string | null
          media_id: string | null
          name: string
          page_id: string
          price: number | null
          price_label: string | null
          price_note: string | null
          price_status: string
          price_updated_by: string | null
          service_card_type_id: string
          service_category_id: string
          service_id: string
          slug: string
          tag: string | null
          unit: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          alt_text?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          display_order: number
          featured?: boolean
          icon?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          legacy_charge_id?: string | null
          media_id?: string | null
          name: string
          page_id: string
          price?: number | null
          price_label?: string | null
          price_note?: string | null
          price_status?: string
          price_updated_by?: string | null
          service_card_type_id: string
          service_category_id: string
          service_id: string
          slug: string
          tag?: string | null
          unit?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          alt_text?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string | null
          display_order?: number
          featured?: boolean
          icon?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          legacy_charge_id?: string | null
          media_id?: string | null
          name?: string
          page_id?: string
          price?: number | null
          price_label?: string | null
          price_note?: string | null
          price_status?: string
          price_updated_by?: string | null
          service_card_type_id?: string
          service_category_id?: string
          service_id?: string
          slug?: string
          tag?: string | null
          unit?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "package_cards_category_type_fkey"
            columns: ["service_category_id", "service_card_type_id"]
            isOneToOne: false
            referencedRelation: "service_category_card_types"
            referencedColumns: ["category_id", "service_card_type_id"]
          },
          {
            foreignKeyName: "package_cards_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_cards_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_cards_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_cards_page_category_fkey"
            columns: ["page_id", "service_category_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["page_id", "id"]
          },
          {
            foreignKeyName: "package_cards_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "website_pages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_cards_price_updated_by_fkey"
            columns: ["price_updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_cards_service_card_type_id_fkey"
            columns: ["service_card_type_id"]
            isOneToOne: false
            referencedRelation: "service_card_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_cards_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: true
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_cards_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      page_features: {
        Row: {
          created_at: string
          description: string | null
          display_order: number
          icon: string | null
          id: string
          is_active: boolean
          media_id: string | null
          page_key: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          display_order?: number
          icon?: string | null
          id?: string
          is_active?: boolean
          media_id?: string | null
          page_key: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          display_order?: number
          icon?: string | null
          id?: string
          is_active?: boolean
          media_id?: string | null
          page_key?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "page_features_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "page_features_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "page_features_page_key_fkey"
            columns: ["page_key"]
            isOneToOne: false
            referencedRelation: "website_pages"
            referencedColumns: ["id"]
          },
        ]
      }
      page_seo: {
        Row: {
          created_at: string
          description: string
          is_active: boolean
          og_image_media_id: string | null
          page_key: string
          robots: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          is_active?: boolean
          og_image_media_id?: string | null
          page_key: string
          robots?: string
          title?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          is_active?: boolean
          og_image_media_id?: string | null
          page_key?: string
          robots?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "page_seo_og_image_media_id_fkey"
            columns: ["og_image_media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "page_seo_og_image_media_id_fkey"
            columns: ["og_image_media_id"]
            isOneToOne: false
            referencedRelation: "media_assets_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "page_seo_page_key_fkey"
            columns: ["page_key"]
            isOneToOne: true
            referencedRelation: "website_pages"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string
          id: string
          is_active: boolean
          phone: string | null
          role_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          full_name: string
          id: string
          is_active?: boolean
          phone?: string | null
          role_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          is_active?: boolean
          phone?: string | null
          role_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      promotions: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          discount_percent: number | null
          display_order: number
          end_date: string | null
          id: string
          is_active: boolean
          media_id: string | null
          page_id: string
          show_on_homepage: boolean
          start_date: string | null
          title: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          discount_percent?: number | null
          display_order?: number
          end_date?: string | null
          id?: string
          is_active?: boolean
          media_id?: string | null
          page_id: string
          show_on_homepage?: boolean
          start_date?: string | null
          title: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          discount_percent?: number | null
          display_order?: number
          end_date?: string | null
          id?: string
          is_active?: boolean
          media_id?: string | null
          page_id?: string
          show_on_homepage?: boolean
          start_date?: string | null
          title?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "promotions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promotions_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promotions_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promotions_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "website_pages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "promotions_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      roles: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      room_layouts: {
        Row: {
          capacity_max: number | null
          capacity_min: number | null
          created_at: string | null
          description: string | null
          display_order: number | null
          icon_class: string | null
          id: string
          is_active: boolean | null
          layout_name: string
          page_id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          capacity_max?: number | null
          capacity_min?: number | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          icon_class?: string | null
          id?: string
          is_active?: boolean | null
          layout_name: string
          page_id: string
          updated_at?: string | null
        }
        Update: {
          capacity_max?: number | null
          capacity_min?: number | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          icon_class?: string | null
          id?: string
          is_active?: boolean | null
          layout_name?: string
          page_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "room_layouts_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "website_pages"
            referencedColumns: ["id"]
          },
        ]
      }
      section_types: {
        Row: {
          created_at: string
          default_config: NonNullable<Json>
          id: string
          is_active: boolean
          key: string
          label: string
          page_flag: string | null
          renderer: string
          scope_column: string | null
          scope_mode: string
          service_card_type_id: string | null
          source_table: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          default_config?: NonNullable<Json>
          id: string
          is_active?: boolean
          key: string
          label: string
          page_flag?: string | null
          renderer: string
          scope_column?: string | null
          scope_mode?: string
          service_card_type_id?: string | null
          source_table?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          default_config?: NonNullable<Json>
          id?: string
          is_active?: boolean
          key?: string
          label?: string
          page_flag?: string | null
          renderer?: string
          scope_column?: string | null
          scope_mode?: string
          service_card_type_id?: string | null
          source_table?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "section_types_service_card_type_id_fkey"
            columns: ["service_card_type_id"]
            isOneToOne: false
            referencedRelation: "service_card_types"
            referencedColumns: ["id"]
          },
        ]
      }
      sections: {
        Row: {
          anchor: string | null
          config: NonNullable<Json>
          content: string | null
          created_at: string | null
          display_all_service_categories: boolean
          display_order: number | null
          id: string
          is_active: boolean | null
          page_id: string
          section_type: string
          section_type_id: string
          service_card_type_id: string | null
          service_card_types_filter: NonNullable<Json>
          service_category_id: string | null
          service_display_mode: string
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          anchor?: string | null
          config?: NonNullable<Json>
          content?: string | null
          created_at?: string | null
          display_all_service_categories?: boolean
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          page_id: string
          section_type: string
          section_type_id: string
          service_card_type_id?: string | null
          service_card_types_filter?: NonNullable<Json>
          service_category_id?: string | null
          service_display_mode?: string
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          anchor?: string | null
          config?: NonNullable<Json>
          content?: string | null
          created_at?: string | null
          display_all_service_categories?: boolean
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          page_id?: string
          section_type?: string
          section_type_id?: string
          service_card_type_id?: string | null
          service_card_types_filter?: NonNullable<Json>
          service_category_id?: string | null
          service_display_mode?: string
          title?: string | null
          updated_at?: string | null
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
            foreignKeyName: "page_sections_service_card_type_id_fkey"
            columns: ["service_card_type_id"]
            isOneToOne: false
            referencedRelation: "service_card_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sections_page_service_category_fkey"
            columns: ["page_id", "service_category_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["page_id", "id"]
          },
          {
            foreignKeyName: "sections_section_type_id_fkey"
            columns: ["section_type_id"]
            isOneToOne: false
            referencedRelation: "section_types"
            referencedColumns: ["id"]
          },
        ]
      }
      service_card_types: {
        Row: {
          created_at: string | null
          description: string | null
          display_order: number | null
          id: string
          is_active: boolean | null
          name: string
          slug: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          name: string
          slug: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          name?: string
          slug?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      service_categories: {
        Row: {
          created_at: string | null
          description: string | null
          display_order: number | null
          icon: string | null
          id: string
          is_active: boolean | null
          name: string
          page_id: string
          slug: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          page_id: string
          slug: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          page_id?: string
          slug?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "service_categories_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "website_pages"
            referencedColumns: ["id"]
          },
        ]
      }
      service_category_card_types: {
        Row: {
          category_id: string
          created_at: string
          created_by: string | null
          display_order: number
          is_primary: boolean
          service_card_type_id: string
        }
        ComputedFields: never
        Insert: {
          category_id: string
          created_at?: string
          created_by?: string | null
          display_order?: number
          is_primary?: boolean
          service_card_type_id: string
        }
        Update: {
          category_id?: string
          created_at?: string
          created_by?: string | null
          display_order?: number
          is_primary?: boolean
          service_card_type_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_category_card_types_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_category_card_types_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_category_card_types_service_card_type_id_fkey"
            columns: ["service_card_type_id"]
            isOneToOne: false
            referencedRelation: "service_card_types"
            referencedColumns: ["id"]
          },
        ]
      }
      services: {
        Row: {
          alt_text: string | null
          category_id: string
          created_at: string
          created_by: string | null
          description: string | null
          display_order: number
          duration_minutes: number | null
          featured: boolean
          href: string | null
          icon: string | null
          id: string
          image_url: string | null
          is_active: boolean
          media_id: string | null
          name: string
          page_id: string
          page_scope: string | null
          price: number | null
          service_card_type_id: string | null
          slug: string
          tag: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          alt_text?: string | null
          category_id: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          display_order?: number
          duration_minutes?: number | null
          featured?: boolean
          href?: string | null
          icon?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          media_id?: string | null
          name: string
          page_id: string
          page_scope?: string | null
          price?: number | null
          service_card_type_id?: string | null
          slug: string
          tag?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          alt_text?: string | null
          category_id?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          display_order?: number
          duration_minutes?: number | null
          featured?: boolean
          href?: string | null
          icon?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          media_id?: string | null
          name?: string
          page_id?: string
          page_scope?: string | null
          price?: number | null
          service_card_type_id?: string | null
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
            foreignKeyName: "services_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "services_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets_view"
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
            foreignKeyName: "services_service_card_type_id_fkey"
            columns: ["service_card_type_id"]
            isOneToOne: false
            referencedRelation: "service_card_types"
            referencedColumns: ["id"]
          },
        ]
      }
      testimonials: {
        Row: {
          approved: boolean
          author_name: string | null
          author_title: string | null
          content: string | null
          created_at: string | null
          created_by: string | null
          display_order: number | null
          id: string
          is_active: boolean
          is_featured: boolean
          media_id: string | null
          page_id: string
          rating: number | null
          source_created_at: string | null
          source_provider: string
          source_review_id: string | null
          source_synced_at: string | null
          source_updated_at: string | null
          updated_at: string | null
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          approved?: boolean
          author_name?: string | null
          author_title?: string | null
          content?: string | null
          created_at?: string | null
          created_by?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean
          is_featured?: boolean
          media_id?: string | null
          page_id: string
          rating?: number | null
          source_created_at?: string | null
          source_provider?: string
          source_review_id?: string | null
          source_synced_at?: string | null
          source_updated_at?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          approved?: boolean
          author_name?: string | null
          author_title?: string | null
          content?: string | null
          created_at?: string | null
          created_by?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean
          is_featured?: boolean
          media_id?: string | null
          page_id?: string
          rating?: number | null
          source_created_at?: string | null
          source_provider?: string
          source_review_id?: string | null
          source_synced_at?: string | null
          source_updated_at?: string | null
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "testimonials_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "testimonials_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "testimonials_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "testimonials_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "website_pages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "testimonials_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      trust_badges: {
        Row: {
          appears_on_pages: string[] | null
          badge_name: string
          badge_value: string | null
          created_at: string | null
          display_order: number | null
          icon_class: string | null
          id: string
          is_active: boolean | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          appears_on_pages?: string[] | null
          badge_name: string
          badge_value?: string | null
          created_at?: string | null
          display_order?: number | null
          icon_class?: string | null
          id?: string
          is_active?: boolean | null
          updated_at?: string | null
        }
        Update: {
          appears_on_pages?: string[] | null
          badge_name?: string
          badge_value?: string | null
          created_at?: string | null
          display_order?: number | null
          icon_class?: string | null
          id?: string
          is_active?: boolean | null
          updated_at?: string | null
        }
        Relationships: []
      }
      website_pages: {
        Row: {
          created_at: string
          footer_groups: string[] | null
          footer_order: number | null
          id: string
          is_active: boolean
          name: string
          nav_group: string | null
          nav_label: string | null
          nav_order: number | null
          route_path: string | null
          service_cards_enabled: boolean
          service_packages_enabled: boolean
          show_in_nav: boolean | null
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          footer_groups?: string[] | null
          footer_order?: number | null
          id?: string
          is_active?: boolean
          name: string
          nav_group?: string | null
          nav_label?: string | null
          nav_order?: number | null
          route_path?: string | null
          service_cards_enabled?: boolean
          service_packages_enabled?: boolean
          show_in_nav?: boolean | null
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          footer_groups?: string[] | null
          footer_order?: number | null
          id?: string
          is_active?: boolean
          name?: string
          nav_group?: string | null
          nav_label?: string | null
          nav_order?: number | null
          route_path?: string | null
          service_cards_enabled?: boolean
          service_packages_enabled?: boolean
          show_in_nav?: boolean | null
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      branding_assets_view: {
        Row: {
          asset_category: string | null
          asset_type_id: string | null
          asset_type_name: string | null
          asset_type_slug: string | null
          brand_name: string | null
          branding_id: string | null
          created_at: string | null
          display_id: number | null
          file_name: string | null
          id: string | null
          is_active: boolean | null
          media_id: string | null
          media_label: string | null
          name: string | null
          public_url: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "branding_assets_asset_type_id_fkey"
            columns: ["asset_type_id"]
            isOneToOne: false
            referencedRelation: "branding_asset_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "branding_assets_branding_id_fkey"
            columns: ["branding_id"]
            isOneToOne: false
            referencedRelation: "branding"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "branding_assets_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "branding_assets_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets_view"
            referencedColumns: ["id"]
          },
        ]
      }
      gallery_page_view: {
        Row: {
          category: string | null
          description: string | null
          display_order: number | null
          file_name: string | null
          id: string | null
          is_featured: boolean | null
          media_alt_text: string | null
          media_id: string | null
          mime_type: string | null
          page_id: string | null
          page_name: string | null
          page_slug: string | null
          public_url: string | null
          title: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "gallery_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gallery_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media_assets_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gallery_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "website_pages"
            referencedColumns: ["id"]
          },
        ]
      }
      media_assets_view: {
        Row: {
          alt_text: string | null
          created_at: string | null
          display_id: number | null
          display_label: string | null
          file_name: string | null
          file_size: number | null
          id: string | null
          media_type: Database["public"]["Enums"]["media_type"] | null
          mime_type: string | null
          page_id: string | null
          page_name: string | null
          page_slug: string | null
          public_url: string | null
          updated_at: string | null
          usage_count: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "media_assets_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "website_pages"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      accept_team_invitation: {
        Args: {
          p_auth_user_id: string
          p_email: string
          p_full_name: string
          p_token_hash: string
        }
        Returns: Json
      }
      admin_booking: {
        Args: {
          p_booking_date: string
          p_booking_number?: string
          p_created_by?: string
          p_customer_id: string
          p_email?: string
          p_end_time: string
          p_full_name?: string
          p_guests?: number
          p_phone?: string
          p_profile_id: string
          p_service_category_id: string
          p_special_requests?: string
          p_start_time: string
        }
        Returns: {
          booking_id: string
          booking_number: string
          customer_id: string
          status: string
        }[]
      }
      cancel_booking: { Args: { p_booking_id: string }; Returns: Json }
      confirm_booking: {
        Args: {
          p_booking_id: string
          p_email?: string
          p_full_name?: string
          p_phone?: string
        }
        Returns: Json
      }
      confirm_delete: { Args: { p_token: string }; Returns: Json }
      create_booking: {
        Args: {
          p_booking_date: string
          p_email?: string
          p_full_name: string
          p_guests?: number
          p_phone: string
          p_service_slug?: string
          p_special_requests?: string
          p_start_time: string
        }
        Returns: {
          booking_date: string
          booking_id: string
          booking_number: string
          customer_id: string
          end_time: string
          guests: number
          service_category_id: string
          start_time: string
          status: string
        }[]
      }
      current_app_role: { Args: Record<PropertyKey, never>; Returns: string }
      get_branding_asset: {
        Args: { p_slug: string }
        Returns: {
          display_id: number
          file_name: string
          id: string
          media_id: string
          public_url: string
        }[]
      }
      get_branding_assets_by_category: {
        Args: { p_category?: string }
        Returns: {
          asset_type_name: string
          asset_type_slug: string
          display_id: number
          file_name: string
          id: string
          is_active: boolean
          media_id: string
          public_url: string
        }[]
      }
      get_dashboard_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      get_media_by_display_id: {
        Args: { p_display_id: number }
        Returns: {
          alt_text: string
          display_id: number
          file_name: string
          id: string
          media_type: string
          public_url: string
        }[]
      }
      get_media_usage: { Args: { p_media_id: string }; Returns: Json }
      get_page_gallery: {
        Args: { p_page_id: string }
        Returns: {
          alt_text: string
          category: string
          description: string
          display_order: number
          file_name: string
          id: string
          is_featured: boolean
          media_id: string
          public_url: string
          title: string
        }[]
      }
      get_page_media: {
        Args: { p_media_type?: string; p_page_id: string }
        Returns: {
          alt_text: string
          display_id: number
          file_name: string
          id: string
          media_type: string
          public_url: string
          usage_count: number
        }[]
      }
      get_section_cards: {
        Args: { p_section_id: string }
        Returns: {
          card: Json
          card_id: string
          card_kind: string
          display_order: number
          page_id: string
        }[]
      }
      get_site_branding: { Args: Record<PropertyKey, never>; Returns: Json }
      is_admin_or_above: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_super_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      normalize_customer_phone: { Args: { p_phone: string }; Returns: string }
      normalize_phone: { Args: { raw: string }; Returns: string }
      request_delete: { Args: { p_id: string; p_table: string }; Returns: Json }
      submit_booking_guarded: {
        Args: {
          p_booking_date: string
          p_email?: string
          p_full_name: string
          p_guests?: number
          p_ip: string
          p_phone: string
          p_service_slug?: string
          p_special_requests?: string
          p_start_time: string
        }
        Returns: {
          booking_date: string
          booking_id: string
          booking_number: string
          customer_id: string
          end_time: string
          guests: number
          service_category_id: string
          start_time: string
          status: string
        }[]
      }
      submit_contact_guarded: {
        Args: {
          p_email: string
          p_ip: string
          p_message: string
          p_name: string
          p_phone: string
          p_subject: string
        }
        Returns: {
          message_id: string
          message_status: string
        }[]
      }
    }
    Enums: {
      media_type:
        | "hero"
        | "gallery"
        | "branding"
        | "service"
        | "testimonial"
        | "promotion"
        | "menu"
        | "seo"
        | "feature"
        | "general"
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
        "general",
      ],
    },
  },
} as const
