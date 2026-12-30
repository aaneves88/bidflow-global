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
      activation_email_log: {
        Row: {
          sent_at: string
          template_name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          sent_at?: string
          template_name: string
          user_id: string
        }
        Update: {
          sent_at?: string
          template_name?: string
          user_id?: string
        }
        Relationships: []
      }
      app_settings: {
        Row: {
          category: string
          id: string
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          category?: string
          id?: string
          key: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Update: {
          category?: string
          id?: string
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      checkout_rescue_log: {
        Row: {
          sent_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          sent_at?: string
          user_id: string
        }
        Update: {
          sent_at?: string
          user_id?: string
        }
        Relationships: []
      }
      clients: {
        Row: {
          address_line: string | null
          city: string | null
          company: string | null
          country: string | null
          created_at: string
          email: string | null
          id: string
          logo_url: string | null
          name: string
          notes: string | null
          phone: string | null
          postal_code: string | null
          state: string | null
          tax_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address_line?: string | null
          city?: string | null
          company?: string | null
          country?: string | null
          created_at?: string
          email?: string | null
          id?: string
          logo_url?: string | null
          name: string
          notes?: string | null
          phone?: string | null
          postal_code?: string | null
          state?: string | null
          tax_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          address_line?: string | null
          city?: string | null
          company?: string | null
          country?: string | null
          created_at?: string
          email?: string | null
          id?: string
          logo_url?: string | null
          name?: string
          notes?: string | null
          phone?: string | null
          postal_code?: string | null
          state?: string | null
          tax_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      coupon_email_log: {
        Row: {
          coupon_code: string
          reason: string
          sent_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          coupon_code: string
          reason: string
          sent_at?: string
          user_id: string
        }
        Update: {
          coupon_code?: string
          reason?: string
          sent_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ebook_leads: {
        Row: {
          created_at: string
          email: string
          id: string
          landing_path: string | null
          name: string | null
          referrer: string | null
          source: string
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          landing_path?: string | null
          name?: string | null
          referrer?: string | null
          source?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          landing_path?: string | null
          name?: string | null
          referrer?: string | null
          source?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: []
      }
      ebook_nurture_log: {
        Row: {
          ebook_lead_id: string
          id: string
          sent_at: string
          step: string
        }
        ComputedFields: never
        Insert: {
          ebook_lead_id: string
          id?: string
          sent_at?: string
          step: string
        }
        Update: {
          ebook_lead_id?: string
          id?: string
          sent_at?: string
          step?: string
        }
        Relationships: [
          {
            foreignKeyName: "ebook_nurture_log_ebook_lead_id_fkey"
            columns: ["ebook_lead_id"]
            isOneToOne: false
            referencedRelation: "ebook_leads"
            referencedColumns: ["id"]
          },
        ]
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      feedback_email_log: {
        Row: {
          sent_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          sent_at?: string
          user_id: string
        }
        Update: {
          sent_at?: string
          user_id?: string
        }
        Relationships: []
      }
      feedback_prompts_shown: {
        Row: {
          id: string
          shown_at: string
          threshold_days: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          shown_at?: string
          threshold_days: number
          user_id: string
        }
        Update: {
          id?: string
          shown_at?: string
          threshold_days?: number
          user_id?: string
        }
        Relationships: []
      }
      internal_secrets: {
        Row: {
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      plans: {
        Row: {
          allow_custom_branding: boolean
          allow_pdf_export: boolean
          allow_templates: boolean
          created_at: string
          currency: string | null
          description: string | null
          features: Json | null
          id: string
          interval: string | null
          is_active: boolean | null
          is_starter: boolean
          max_clients: number | null
          max_proposals: number | null
          metadata: NonNullable<Json>
          name: string
          price: number | null
          trial_days: number
        }
        ComputedFields: never
        Insert: {
          allow_custom_branding?: boolean
          allow_pdf_export?: boolean
          allow_templates?: boolean
          created_at?: string
          currency?: string | null
          description?: string | null
          features?: Json | null
          id?: string
          interval?: string | null
          is_active?: boolean | null
          is_starter?: boolean
          max_clients?: number | null
          max_proposals?: number | null
          metadata?: NonNullable<Json>
          name: string
          price?: number | null
          trial_days?: number
        }
        Update: {
          allow_custom_branding?: boolean
          allow_pdf_export?: boolean
          allow_templates?: boolean
          created_at?: string
          currency?: string | null
          description?: string | null
          features?: Json | null
          id?: string
          interval?: string | null
          is_active?: boolean | null
          is_starter?: boolean
          max_clients?: number | null
          max_proposals?: number | null
          metadata?: NonNullable<Json>
          name?: string
          price?: number | null
          trial_days?: number
        }
        Relationships: []
      }
      product_events: {
        Row: {
          created_at: string
          event_name: string
          id: string
          properties: Json | null
          referrer: string | null
          user_id: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_name: string
          id?: string
          properties?: Json | null
          referrer?: string | null
          user_id?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          created_at?: string
          event_name?: string
          id?: string
          properties?: Json | null
          referrer?: string | null
          user_id?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: []
      }
      products: {
        Row: {
          created_at: string
          default_price: number
          description: string | null
          id: string
          image_urls: string[]
          is_active: boolean
          name: string
          unit: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          default_price?: number
          description?: string | null
          id?: string
          image_urls?: string[]
          is_active?: boolean
          name: string
          unit?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          default_price?: number
          description?: string | null
          id?: string
          image_urls?: string[]
          is_active?: boolean
          name?: string
          unit?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          accent_color: string | null
          avatar_url: string | null
          billing_email: string | null
          company_name: string | null
          created_at: string
          credential_note: string | null
          email: string | null
          full_name: string | null
          id: string
          logo_url: string | null
          onboarding_complete: boolean
          payment_link: string | null
          payment_link_label: string | null
          phone: string | null
          photo_url: string | null
          pix_key: string | null
          pix_key_type: string | null
          primary_color: string | null
          referral_code: string | null
          secondary_color: string | null
          signup_landing_path: string | null
          signup_referrer: string | null
          signup_utm_campaign: string | null
          signup_utm_content: string | null
          signup_utm_medium: string | null
          signup_utm_source: string | null
          tagline: string | null
          tax_id: string | null
          tax_id_type: string | null
          trust_note: string | null
        }
        ComputedFields: never
        Insert: {
          accent_color?: string | null
          avatar_url?: string | null
          billing_email?: string | null
          company_name?: string | null
          created_at?: string
          credential_note?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          logo_url?: string | null
          onboarding_complete?: boolean
          payment_link?: string | null
          payment_link_label?: string | null
          phone?: string | null
          photo_url?: string | null
          pix_key?: string | null
          pix_key_type?: string | null
          primary_color?: string | null
          referral_code?: string | null
          secondary_color?: string | null
          signup_landing_path?: string | null
          signup_referrer?: string | null
          signup_utm_campaign?: string | null
          signup_utm_content?: string | null
          signup_utm_medium?: string | null
          signup_utm_source?: string | null
          tagline?: string | null
          tax_id?: string | null
          tax_id_type?: string | null
          trust_note?: string | null
        }
        Update: {
          accent_color?: string | null
          avatar_url?: string | null
          billing_email?: string | null
          company_name?: string | null
          created_at?: string
          credential_note?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          logo_url?: string | null
          onboarding_complete?: boolean
          payment_link?: string | null
          payment_link_label?: string | null
          phone?: string | null
          photo_url?: string | null
          pix_key?: string | null
          pix_key_type?: string | null
          primary_color?: string | null
          referral_code?: string | null
          secondary_color?: string | null
          signup_landing_path?: string | null
          signup_referrer?: string | null
          signup_utm_campaign?: string | null
          signup_utm_content?: string | null
          signup_utm_medium?: string | null
          signup_utm_source?: string | null
          tagline?: string | null
          tax_id?: string | null
          tax_id_type?: string | null
          trust_note?: string | null
        }
        Relationships: []
      }
      proposal_followup_log: {
        Row: {
          id: string
          proposal_id: string
          sent_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          proposal_id: string
          sent_at?: string
          user_id: string
        }
        Update: {
          id?: string
          proposal_id?: string
          sent_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "proposal_followup_log_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: true
            referencedRelation: "proposals"
            referencedColumns: ["id"]
          },
        ]
      }
      proposal_items: {
        Row: {
          created_at: string
          description: string
          id: string
          position: number
          product_id: string | null
          proposal_id: string
          quantity: number
          total: number
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id?: string
          position?: number
          product_id?: string | null
          proposal_id: string
          quantity?: number
          total?: number
          unit_price?: number
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          position?: number
          product_id?: string | null
          proposal_id?: string
          quantity?: number
          total?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "proposal_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proposal_items_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "proposals"
            referencedColumns: ["id"]
          },
        ]
      }
      proposal_signatures: {
        Row: {
          created_at: string
          id: string
          ip_address: string | null
          proposal_id: string
          signed_at: string
          signer_email: string | null
          signer_name: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          ip_address?: string | null
          proposal_id: string
          signed_at?: string
          signer_email?: string | null
          signer_name: string
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          ip_address?: string | null
          proposal_id?: string
          signed_at?: string
          signer_email?: string | null
          signer_name?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "proposal_signatures_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "proposals"
            referencedColumns: ["id"]
          },
        ]
      }
      proposal_status_history: {
        Row: {
          changed_by: string | null
          created_at: string
          id: string
          notes: string | null
          proposal_id: string
          status_id: string | null
        }
        ComputedFields: never
        Insert: {
          changed_by?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          proposal_id: string
          status_id?: string | null
        }
        Update: {
          changed_by?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          proposal_id?: string
          status_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "proposal_status_history_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "proposals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proposal_status_history_status_id_fkey"
            columns: ["status_id"]
            isOneToOne: false
            referencedRelation: "proposal_statuses"
            referencedColumns: ["id"]
          },
        ]
      }
      proposal_statuses: {
        Row: {
          color: string
          created_at: string
          id: string
          is_default: boolean | null
          is_final: boolean | null
          is_won: boolean
          name: string
          position: number
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          id?: string
          is_default?: boolean | null
          is_final?: boolean | null
          is_won?: boolean
          name: string
          position?: number
        }
        Update: {
          color?: string
          created_at?: string
          id?: string
          is_default?: boolean | null
          is_final?: boolean | null
          is_won?: boolean
          name?: string
          position?: number
        }
        Relationships: []
      }
      proposal_usage_events: {
        Row: {
          created_at: string
          event_type: string
          id: string
          proposal_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          proposal_id: string
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          proposal_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "proposal_usage_events_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "proposals"
            referencedColumns: ["id"]
          },
        ]
      }
      proposal_views: {
        Row: {
          id: string
          ip_hash: string | null
          proposal_id: string
          user_agent: string | null
          viewed_at: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          ip_hash?: string | null
          proposal_id: string
          user_agent?: string | null
          viewed_at?: string
        }
        Update: {
          id?: string
          ip_hash?: string | null
          proposal_id?: string
          user_agent?: string | null
          viewed_at?: string
        }
        Relationships: []
      }
      proposals: {
        Row: {
          client_id: string | null
          closed_amount: number | null
          closed_at: string | null
          closed_notes: string | null
          created_at: string
          currency: string
          description: string | null
          discount_amount: number
          discount_type: string
          id: string
          notes: string | null
          payment_link: string | null
          payment_link_label: string | null
          pix_key: string | null
          pix_key_type: string | null
          public_code: string
          show_cover: boolean
          show_why_me: boolean
          status_id: string | null
          terms: string | null
          title: string
          total_amount: number
          updated_at: string
          user_id: string
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          client_id?: string | null
          closed_amount?: number | null
          closed_at?: string | null
          closed_notes?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          discount_amount?: number
          discount_type?: string
          id?: string
          notes?: string | null
          payment_link?: string | null
          payment_link_label?: string | null
          pix_key?: string | null
          pix_key_type?: string | null
          public_code?: string
          show_cover?: boolean
          show_why_me?: boolean
          status_id?: string | null
          terms?: string | null
          title: string
          total_amount?: number
          updated_at?: string
          user_id: string
          valid_until?: string | null
        }
        Update: {
          client_id?: string | null
          closed_amount?: number | null
          closed_at?: string | null
          closed_notes?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          discount_amount?: number
          discount_type?: string
          id?: string
          notes?: string | null
          payment_link?: string | null
          payment_link_label?: string | null
          pix_key?: string | null
          pix_key_type?: string | null
          public_code?: string
          show_cover?: boolean
          show_why_me?: boolean
          status_id?: string | null
          terms?: string | null
          title?: string
          total_amount?: number
          updated_at?: string
          user_id?: string
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "proposals_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proposals_status_id_fkey"
            columns: ["status_id"]
            isOneToOne: false
            referencedRelation: "proposal_statuses"
            referencedColumns: ["id"]
          },
        ]
      }
      public_proposal_rate_log: {
        Row: {
          action: string
          created_at: string
          id: string
          ip_hash: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          id?: string
          ip_hash: string
        }
        Update: {
          action?: string
          created_at?: string
          id?: string
          ip_hash?: string
        }
        Relationships: []
      }
      referral_partners: {
        Row: {
          contact: string | null
          coupon_code: string | null
          created_at: string | null
          discount_duration: string | null
          discount_percent: number | null
          id: string
          is_active: boolean | null
          last_contact_at: string | null
          name: string
          notes: string | null
          repasse_rule: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          contact?: string | null
          coupon_code?: string | null
          created_at?: string | null
          discount_duration?: string | null
          discount_percent?: number | null
          id?: string
          is_active?: boolean | null
          last_contact_at?: string | null
          name: string
          notes?: string | null
          repasse_rule?: string | null
          status?: string
        }
        Update: {
          contact?: string | null
          coupon_code?: string | null
          created_at?: string | null
          discount_duration?: string | null
          discount_percent?: number | null
          id?: string
          is_active?: boolean | null
          last_contact_at?: string | null
          name?: string
          notes?: string | null
          repasse_rule?: string | null
          status?: string
        }
        Relationships: []
      }
      referral_payouts: {
        Row: {
          amount_brl: number
          created_at: string | null
          id: string
          notes: string | null
          paid_at: string | null
          partner_id: string
          status: string
          stripe_subscription_id: string | null
          user_plan_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_brl: number
          created_at?: string | null
          id?: string
          notes?: string | null
          paid_at?: string | null
          partner_id: string
          status?: string
          stripe_subscription_id?: string | null
          user_plan_id?: string | null
        }
        Update: {
          amount_brl?: number
          created_at?: string | null
          id?: string
          notes?: string | null
          paid_at?: string | null
          partner_id?: string
          status?: string
          stripe_subscription_id?: string | null
          user_plan_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "referral_payouts_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "referral_partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referral_payouts_user_plan_id_fkey"
            columns: ["user_plan_id"]
            isOneToOne: false
            referencedRelation: "user_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      referrals: {
        Row: {
          converted_at: string | null
          created_at: string
          discount_percent: number
          id: string
          paid_at: string | null
          referral_code: string
          referred_user_id: string | null
          referrer_user_id: string
          reward_granted_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          converted_at?: string | null
          created_at?: string
          discount_percent?: number
          id?: string
          paid_at?: string | null
          referral_code: string
          referred_user_id?: string | null
          referrer_user_id: string
          reward_granted_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          converted_at?: string | null
          created_at?: string
          discount_percent?: number
          id?: string
          paid_at?: string | null
          referral_code?: string
          referred_user_id?: string | null
          referrer_user_id?: string
          reward_granted_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      revenuecat_events: {
        Row: {
          app_user_id: string
          created_at: string
          environment: string
          event_id: string
          event_type: string
          id: string
          payload: NonNullable<Json>
          product_id: string | null
        }
        ComputedFields: never
        Insert: {
          app_user_id: string
          created_at?: string
          environment?: string
          event_id: string
          event_type: string
          id?: string
          payload: NonNullable<Json>
          product_id?: string | null
        }
        Update: {
          app_user_id?: string
          created_at?: string
          environment?: string
          event_id?: string
          event_type?: string
          id?: string
          payload?: NonNullable<Json>
          product_id?: string | null
        }
        Relationships: []
      }
      signup_ip_log: {
        Row: {
          created_at: string
          id: string
          ip_hash: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          ip_hash: string
        }
        Update: {
          created_at?: string
          id?: string
          ip_hash?: string
        }
        Relationships: []
      }
      stripe_events: {
        Row: {
          id: string
          received_at: string
        }
        ComputedFields: never
        Insert: {
          id: string
          received_at?: string
        }
        Update: {
          id?: string
          received_at?: string
        }
        Relationships: []
      }
      support_ticket_messages: {
        Row: {
          author_id: string | null
          author_role: string
          body: string
          created_at: string
          id: string
          ticket_id: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          author_role?: string
          body: string
          created_at?: string
          id?: string
          ticket_id: string
        }
        Update: {
          author_id?: string | null
          author_role?: string
          body?: string
          created_at?: string
          id?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_ticket_messages_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          attachment_path: string | null
          category: Database["public"]["Enums"]["support_category"]
          created_at: string
          description: string
          id: string
          page_path: string | null
          reporter_email: string
          status: Database["public"]["Enums"]["support_status"]
          updated_at: string
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          attachment_path?: string | null
          category?: Database["public"]["Enums"]["support_category"]
          created_at?: string
          description: string
          id?: string
          page_path?: string | null
          reporter_email: string
          status?: Database["public"]["Enums"]["support_status"]
          updated_at?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          attachment_path?: string | null
          category?: Database["public"]["Enums"]["support_category"]
          created_at?: string
          description?: string
          id?: string
          page_path?: string | null
          reporter_email?: string
          status?: Database["public"]["Enums"]["support_status"]
          updated_at?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      text_snippets: {
        Row: {
          body: string
          created_at: string
          id: string
          kind: string
          position: number
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          kind?: string
          position?: number
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          kind?: string
          position?: number
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_plans: {
        Row: {
          created_at: string
          expires_at: string | null
          granted_by: string | null
          id: string
          plan_id: string
          referral_partner_id: string | null
          starts_at: string
          status: string
          stripe_customer_id: string | null
          stripe_email: string | null
          stripe_subscription_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string | null
          granted_by?: string | null
          id?: string
          plan_id: string
          referral_partner_id?: string | null
          starts_at?: string
          status?: string
          stripe_customer_id?: string | null
          stripe_email?: string | null
          stripe_subscription_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string | null
          granted_by?: string | null
          id?: string
          plan_id?: string
          referral_partner_id?: string | null
          starts_at?: string
          status?: string
          stripe_customer_id?: string | null
          stripe_email?: string | null
          stripe_subscription_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_plans_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_plans_referral_partner_id_fkey"
            columns: ["referral_partner_id"]
            isOneToOne: false
            referencedRelation: "referral_partners"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_proposal: { Args: { p_code: string }; Returns: undefined }
      generate_referral_code: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_admin_activation_by_channel: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_admin_activation_stats: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_admin_landing_funnel: {
        Args: { _days?: number }
        Returns: {
          step: string
          total: number
        }[]
      }
      get_admin_niche_funnel: {
        Args: { p_days?: number }
        Returns: {
          cta_clicks: number
          first_proposals: number
          niche: string
          page_views: number
          public_views: number
          signups: number
          template_copies: number
        }[]
      }
      get_admin_proposal_usage: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_admin_referrals: {
        Args: Record<PropertyKey, never>
        Returns: {
          converted_at: string
          created_at: string
          discount_percent: number
          id: string
          paid_at: string
          referral_code: string
          referred_email: string
          referred_full_name: string
          referrer_email: string
          referrer_full_name: string
          referrer_user_id: string
          reward_granted_at: string
          status: string
        }[]
      }
      get_admin_user_activity: {
        Args: Record<PropertyKey, never>
        Returns: {
          clients_count: number
          created_at: string
          email: string
          full_name: string
          id: string
          last_proposal_at: string
          last_sign_in_at: string
          proposals_count: number
        }[]
      }
      get_admin_weekly_report: {
        Args: Record<PropertyKey, never>
        Returns: {
          new_users: number
          paid_subscriptions: number
          proposals_created: number
          trial_subscriptions: number
          week_end: string
          week_start: string
        }[]
      }
      get_my_referrals: {
        Args: Record<PropertyKey, never>
        Returns: {
          converted_at: string
          created_at: string
          discount_percent: number
          id: string
          paid_at: string
          referral_code: string
          referred_created_at: string
          referred_email: string
          referred_full_name: string
          status: string
        }[]
      }
      get_proposal_branding: {
        Args: { p_code: string }
        Returns: {
          accent_color: string
          company_name: string
          credential_note: string
          has_active_plan: boolean
          logo_url: string
          photo_url: string
          primary_color: string
          secondary_color: string
          tagline: string
          trust_note: string
        }[]
      }
      get_proposal_payment_link: {
        Args: { p_code: string }
        Returns: {
          label: string
          url: string
        }[]
      }
      get_proposal_pix: {
        Args: { p_code: string }
        Returns: {
          merchant_name: string
          pix_key: string
          pix_key_type: string
        }[]
      }
      get_proposal_signature: {
        Args: { p_code: string }
        Returns: {
          signed_at: string
          signer_name: string
        }[]
      }
      get_public_proposal: { Args: { p_code: string }; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      plan_limit_for: {
        Args: { _kind: string; _user_id: string }
        Returns: number
      }
      record_proposal_view: {
        Args: { p_code: string; p_user_agent?: string }
        Returns: undefined
      }
      record_public_pdf_download: {
        Args: { p_code: string }
        Returns: undefined
      }
      sign_proposal: {
        Args: {
          p_code: string
          p_signer_email?: string
          p_signer_name: string
          p_user_agent?: string
        }
        Returns: string
      }
    }
    Enums: {
      app_role: "admin" | "user"
      support_category: "bug" | "question" | "suggestion" | "feedback"
      support_status: "open" | "answered" | "closed"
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
      app_role: ["admin", "user"],
      support_category: ["bug", "question", "suggestion", "feedback"],
      support_status: ["open", "answered", "closed"],
    },
  },
} as const
