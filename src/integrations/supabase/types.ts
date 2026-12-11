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
      ai_translation_cache: {
        Row: {
          cache_key: string
          created_at: string
          result: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          cache_key: string
          created_at?: string
          result: NonNullable<Json>
        }
        Update: {
          cache_key?: string
          created_at?: string
          result?: NonNullable<Json>
        }
        Relationships: []
      }
      blog_post_ratings: {
        Row: {
          comment: string | null
          created_at: string
          id: string
          post_id: string
          stars: number
          user_agent: string | null
          visitor_key: string
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string
          id?: string
          post_id: string
          stars: number
          user_agent?: string | null
          visitor_key: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          id?: string
          post_id?: string
          stars?: number
          user_agent?: string | null
          visitor_key?: string
        }
        Relationships: [
          {
            foreignKeyName: "blog_post_ratings_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_posts: {
        Row: {
          content: string
          content_de: string | null
          content_en: string | null
          content_es: string | null
          content_fr: string | null
          content_it: string | null
          content_zh_cn: string | null
          content_zh_tw: string | null
          created_at: string
          excerpt: string | null
          excerpt_de: string | null
          excerpt_en: string | null
          excerpt_es: string | null
          excerpt_fr: string | null
          excerpt_it: string | null
          excerpt_zh_cn: string | null
          excerpt_zh_tw: string | null
          featured_image_alt: string | null
          id: string
          image_url: string | null
          is_published: boolean
          meta_description: string | null
          meta_keywords: string | null
          meta_keywords_es: string | null
          meta_keywords_pt: string | null
          meta_title_en: string | null
          slug: string
          tags: string[] | null
          title: string
          title_de: string | null
          title_en: string | null
          title_es: string | null
          title_fr: string | null
          title_it: string | null
          title_zh_cn: string | null
          title_zh_tw: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content: string
          content_de?: string | null
          content_en?: string | null
          content_es?: string | null
          content_fr?: string | null
          content_it?: string | null
          content_zh_cn?: string | null
          content_zh_tw?: string | null
          created_at?: string
          excerpt?: string | null
          excerpt_de?: string | null
          excerpt_en?: string | null
          excerpt_es?: string | null
          excerpt_fr?: string | null
          excerpt_it?: string | null
          excerpt_zh_cn?: string | null
          excerpt_zh_tw?: string | null
          featured_image_alt?: string | null
          id?: string
          image_url?: string | null
          is_published?: boolean
          meta_description?: string | null
          meta_keywords?: string | null
          meta_keywords_es?: string | null
          meta_keywords_pt?: string | null
          meta_title_en?: string | null
          slug: string
          tags?: string[] | null
          title: string
          title_de?: string | null
          title_en?: string | null
          title_es?: string | null
          title_fr?: string | null
          title_it?: string | null
          title_zh_cn?: string | null
          title_zh_tw?: string | null
          updated_at?: string
        }
        Update: {
          content?: string
          content_de?: string | null
          content_en?: string | null
          content_es?: string | null
          content_fr?: string | null
          content_it?: string | null
          content_zh_cn?: string | null
          content_zh_tw?: string | null
          created_at?: string
          excerpt?: string | null
          excerpt_de?: string | null
          excerpt_en?: string | null
          excerpt_es?: string | null
          excerpt_fr?: string | null
          excerpt_it?: string | null
          excerpt_zh_cn?: string | null
          excerpt_zh_tw?: string | null
          featured_image_alt?: string | null
          id?: string
          image_url?: string | null
          is_published?: boolean
          meta_description?: string | null
          meta_keywords?: string | null
          meta_keywords_es?: string | null
          meta_keywords_pt?: string | null
          meta_title_en?: string | null
          slug?: string
          tags?: string[] | null
          title?: string
          title_de?: string | null
          title_en?: string | null
          title_es?: string | null
          title_fr?: string | null
          title_it?: string | null
          title_zh_cn?: string | null
          title_zh_tw?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      email_leads: {
        Row: {
          created_at: string
          email: string
          id: string
          language: string | null
          name: string | null
          source_slug: string | null
          source_url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          language?: string | null
          name?: string | null
          source_slug?: string | null
          source_url?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          language?: string | null
          name?: string | null
          source_slug?: string | null
          source_url?: string | null
        }
        Relationships: []
      }
      fin_clientes: {
        Row: {
          contato: string | null
          created_at: string
          email: string | null
          endereco: string | null
          id: string
          nome: string
          tax_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contato?: string | null
          created_at?: string
          email?: string | null
          endereco?: string | null
          id?: string
          nome: string
          tax_id?: string | null
          updated_at?: string
        }
        Update: {
          contato?: string | null
          created_at?: string
          email?: string | null
          endereco?: string | null
          id?: string
          nome?: string
          tax_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      fin_despesas: {
        Row: {
          created_at: string
          descricao: string
          id: string
          valor: number
          venda_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          descricao?: string
          id?: string
          valor?: number
          venda_id: string
        }
        Update: {
          created_at?: string
          descricao?: string
          id?: string
          valor?: number
          venda_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fin_despesas_venda_id_fkey"
            columns: ["venda_id"]
            isOneToOne: false
            referencedRelation: "fin_vendas"
            referencedColumns: ["id"]
          },
        ]
      }
      fin_despesas_fixas: {
        Row: {
          created_at: string
          data_pagamento: string | null
          descricao: string
          id: string
          mes: string
          valor: number
          vencimento: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data_pagamento?: string | null
          descricao: string
          id?: string
          mes: string
          valor?: number
          vencimento?: string | null
        }
        Update: {
          created_at?: string
          data_pagamento?: string | null
          descricao?: string
          id?: string
          mes?: string
          valor?: number
          vencimento?: string | null
        }
        Relationships: []
      }
      fin_despesas_operacionais: {
        Row: {
          created_at: string
          data_pagamento: string | null
          descricao: string
          id: string
          valor: number
          vencimento: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data_pagamento?: string | null
          descricao: string
          id?: string
          valor?: number
          vencimento: string
        }
        Update: {
          created_at?: string
          data_pagamento?: string | null
          descricao?: string
          id?: string
          valor?: number
          vencimento?: string
        }
        Relationships: []
      }
      fin_guias: {
        Row: {
          contato: string | null
          created_at: string
          id: string
          nome: string
          pix: string | null
        }
        ComputedFields: never
        Insert: {
          contato?: string | null
          created_at?: string
          id?: string
          nome: string
          pix?: string | null
        }
        Update: {
          contato?: string | null
          created_at?: string
          id?: string
          nome?: string
          pix?: string | null
        }
        Relationships: []
      }
      fin_hoteis: {
        Row: {
          created_at: string
          endereco: string | null
          id: string
          nome: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          endereco?: string | null
          id?: string
          nome: string
        }
        Update: {
          created_at?: string
          endereco?: string | null
          id?: string
          nome?: string
        }
        Relationships: []
      }
      fin_vendas: {
        Row: {
          campos_editados: string[]
          cliente_id: string | null
          comissao: number | null
          contato: string | null
          created_at: string
          created_by: string | null
          data: string
          data_tour: string | null
          despesas: number
          google_event_id: string | null
          guia_responsavel: string | null
          hotel: string | null
          id: string
          id_externo: string | null
          modo_pagamento: string
          nome_pax: string
          observacoes: string | null
          origem: Database["public"]["Enums"]["fin_origem"]
          quantidade: number
          tour: string
          updated_at: string
          valor: number
          valor_cobrado: number
          vendedor: string | null
        }
        ComputedFields: never
        Insert: {
          campos_editados?: string[]
          cliente_id?: string | null
          comissao?: number | null
          contato?: string | null
          created_at?: string
          created_by?: string | null
          data?: string
          data_tour?: string | null
          despesas?: number
          google_event_id?: string | null
          guia_responsavel?: string | null
          hotel?: string | null
          id?: string
          id_externo?: string | null
          modo_pagamento?: string
          nome_pax?: string
          observacoes?: string | null
          origem?: Database["public"]["Enums"]["fin_origem"]
          quantidade?: number
          tour?: string
          updated_at?: string
          valor?: number
          valor_cobrado?: number
          vendedor?: string | null
        }
        Update: {
          campos_editados?: string[]
          cliente_id?: string | null
          comissao?: number | null
          contato?: string | null
          created_at?: string
          created_by?: string | null
          data?: string
          data_tour?: string | null
          despesas?: number
          google_event_id?: string | null
          guia_responsavel?: string | null
          hotel?: string | null
          id?: string
          id_externo?: string | null
          modo_pagamento?: string
          nome_pax?: string
          observacoes?: string | null
          origem?: Database["public"]["Enums"]["fin_origem"]
          quantidade?: number
          tour?: string
          updated_at?: string
          valor?: number
          valor_cobrado?: number
          vendedor?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fin_vendas_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "fin_clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      guides: {
        Row: {
          bio: string | null
          bio_en: string | null
          bio_es: string | null
          created_at: string
          id: string
          is_active: boolean
          languages: string[]
          name: string
          photo_url: string | null
          role: string | null
          role_en: string | null
          role_es: string | null
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          bio_en?: string | null
          bio_es?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          languages?: string[]
          name: string
          photo_url?: string | null
          role?: string | null
          role_en?: string | null
          role_es?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          bio?: string | null
          bio_en?: string | null
          bio_es?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          languages?: string[]
          name?: string
          photo_url?: string | null
          role?: string | null
          role_en?: string | null
          role_es?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      match_overrides: {
        Row: {
          available_spots: number | null
          created_at: string
          id: string
          match_id: string
          max_per_purchase: number | null
          slug: string | null
          sold_count_local: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          available_spots?: number | null
          created_at?: string
          id?: string
          match_id: string
          max_per_purchase?: number | null
          slug?: string | null
          sold_count_local?: number | null
          updated_at?: string
        }
        Update: {
          available_spots?: number | null
          created_at?: string
          id?: string
          match_id?: string
          max_per_purchase?: number | null
          slug?: string | null
          sold_count_local?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      matches: {
        Row: {
          attention_json: Json | null
          available_spots: number
          away_team: string
          away_team_logo: string | null
          bring_json: Json | null
          competition: string
          created_at: string
          custom_options_json: Json | null
          description_en: string | null
          description_pt: string | null
          dont_bring_json: Json | null
          high_demand: boolean | null
          home_team: string
          home_team_logo: string | null
          id: string
          image_url: string | null
          included_json: Json | null
          includes_guide: boolean
          includes_ticket: boolean
          includes_transfer: boolean
          match_date: string
          not_included_json: Json | null
          not_suitable_json: Json | null
          price: number
          price_premium: number | null
          sectors_json: Json | null
          slug: string | null
          sold_count: number
          stadium: string | null
          status: string
          updated_at: string
          venue: string
        }
        ComputedFields: never
        Insert: {
          attention_json?: Json | null
          available_spots?: number
          away_team: string
          away_team_logo?: string | null
          bring_json?: Json | null
          competition?: string
          created_at?: string
          custom_options_json?: Json | null
          description_en?: string | null
          description_pt?: string | null
          dont_bring_json?: Json | null
          high_demand?: boolean | null
          home_team: string
          home_team_logo?: string | null
          id?: string
          image_url?: string | null
          included_json?: Json | null
          includes_guide?: boolean
          includes_ticket?: boolean
          includes_transfer?: boolean
          match_date: string
          not_included_json?: Json | null
          not_suitable_json?: Json | null
          price: number
          price_premium?: number | null
          sectors_json?: Json | null
          slug?: string | null
          sold_count?: number
          stadium?: string | null
          status?: string
          updated_at?: string
          venue?: string
        }
        Update: {
          attention_json?: Json | null
          available_spots?: number
          away_team?: string
          away_team_logo?: string | null
          bring_json?: Json | null
          competition?: string
          created_at?: string
          custom_options_json?: Json | null
          description_en?: string | null
          description_pt?: string | null
          dont_bring_json?: Json | null
          high_demand?: boolean | null
          home_team?: string
          home_team_logo?: string | null
          id?: string
          image_url?: string | null
          included_json?: Json | null
          includes_guide?: boolean
          includes_ticket?: boolean
          includes_transfer?: boolean
          match_date?: string
          not_included_json?: Json | null
          not_suitable_json?: Json | null
          price?: number
          price_premium?: number | null
          sectors_json?: Json | null
          slug?: string | null
          sold_count?: number
          stadium?: string | null
          status?: string
          updated_at?: string
          venue?: string
        }
        Relationships: []
      }
      pages: {
        Row: {
          content: string | null
          created_at: string
          href: string
          id: string
          is_visible: boolean
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          created_at?: string
          href: string
          id?: string
          is_visible?: boolean
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          content?: string | null
          created_at?: string
          href?: string
          id?: string
          is_visible?: boolean
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      paid_sale_email_config: {
        Row: {
          endpoint: string
          id: boolean
        }
        ComputedFields: never
        Insert: {
          endpoint: string
          id?: boolean
        }
        Update: {
          endpoint?: string
          id?: boolean
        }
        Relationships: []
      }
      paid_sale_email_deliveries: {
        Row: {
          admin_sent_at: string | null
          attempts: number
          completed_at: string | null
          created_at: string
          customer_sent_at: string | null
          last_error: string | null
          locked_until: string | null
          next_attempt_at: string
          sale_id: string
          token: string
        }
        ComputedFields: never
        Insert: {
          admin_sent_at?: string | null
          attempts?: number
          completed_at?: string | null
          created_at?: string
          customer_sent_at?: string | null
          last_error?: string | null
          locked_until?: string | null
          next_attempt_at?: string
          sale_id: string
          token?: string
        }
        Update: {
          admin_sent_at?: string | null
          attempts?: number
          completed_at?: string | null
          created_at?: string
          customer_sent_at?: string | null
          last_error?: string | null
          locked_until?: string | null
          next_attempt_at?: string
          sale_id?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "paid_sale_email_deliveries_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: true
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
        ]
      }
      pending_stripe_check_config: {
        Row: {
          endpoint: string
          id: boolean
        }
        ComputedFields: never
        Insert: {
          endpoint: string
          id?: boolean
        }
        Update: {
          endpoint?: string
          id?: boolean
        }
        Relationships: []
      }
      pending_stripe_checks: {
        Row: {
          attempts: number
          completed_at: string | null
          due_at: string
          last_error: string | null
          locked_until: string | null
          next_attempt_at: string
          outcome: string | null
          sale_id: string
          session_id: string
          token: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          completed_at?: string | null
          due_at: string
          last_error?: string | null
          locked_until?: string | null
          next_attempt_at: string
          outcome?: string | null
          sale_id: string
          session_id: string
          token?: string
        }
        Update: {
          attempts?: number
          completed_at?: string | null
          due_at?: string
          last_error?: string | null
          locked_until?: string | null
          next_attempt_at?: string
          outcome?: string | null
          sale_id?: string
          session_id?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "pending_stripe_checks_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: true
            referencedRelation: "sales"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          id: string
          role: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          role?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          role?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          author_location: string
          author_name: string
          content: string
          content_en: string | null
          content_es: string | null
          created_at: string
          id: string
          is_published: boolean
          rating: number
          review_date: string
          sort_order: number
          title: string
          title_en: string | null
          title_es: string | null
          tour_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_location?: string
          author_name: string
          content: string
          content_en?: string | null
          content_es?: string | null
          created_at?: string
          id?: string
          is_published?: boolean
          rating?: number
          review_date?: string
          sort_order?: number
          title: string
          title_en?: string | null
          title_es?: string | null
          tour_name?: string
          updated_at?: string
        }
        Update: {
          author_location?: string
          author_name?: string
          content?: string
          content_en?: string | null
          content_es?: string | null
          created_at?: string
          id?: string
          is_published?: boolean
          rating?: number
          review_date?: string
          sort_order?: number
          title?: string
          title_en?: string | null
          title_es?: string | null
          tour_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      sales: {
        Row: {
          created_at: string | null
          currency: string | null
          customer_email: string
          customer_name: string
          customer_phone: string | null
          emails_sent: boolean
          id: string
          is_archived: boolean | null
          is_cancelled: boolean | null
          is_paid: boolean | null
          is_private: boolean | null
          passengers_json: Json | null
          payment_link: string | null
          provider: string | null
          quantity: number | null
          selected_date: string | null
          selected_period: string | null
          total_price: number | null
          tour_id: string
          tour_slug: string | null
          tour_title: string | null
          fin_is_football: boolean | null
          fin_upsert_from_sale: undefined | null
        }
        ComputedFields: "fin_is_football" | "fin_upsert_from_sale"
        Insert: {
          created_at?: string | null
          currency?: string | null
          customer_email: string
          customer_name: string
          customer_phone?: string | null
          emails_sent?: boolean
          id?: string
          is_archived?: boolean | null
          is_cancelled?: boolean | null
          is_paid?: boolean | null
          is_private?: boolean | null
          passengers_json?: Json | null
          payment_link?: string | null
          provider?: string | null
          quantity?: number | null
          selected_date?: string | null
          selected_period?: string | null
          total_price?: number | null
          tour_id: string
          tour_slug?: string | null
          tour_title?: string | null
        }
        Update: {
          created_at?: string | null
          currency?: string | null
          customer_email?: string
          customer_name?: string
          customer_phone?: string | null
          emails_sent?: boolean
          id?: string
          is_archived?: boolean | null
          is_cancelled?: boolean | null
          is_paid?: boolean | null
          is_private?: boolean | null
          passengers_json?: Json | null
          payment_link?: string | null
          provider?: string | null
          quantity?: number | null
          selected_date?: string | null
          selected_period?: string | null
          total_price?: number | null
          tour_id?: string
          tour_slug?: string | null
          tour_title?: string | null
        }
        Relationships: []
      }
      short_links: {
        Row: {
          clicks: number
          code: string
          created_at: string
          created_by: string | null
          id: string
          label: string | null
          target_url: string
        }
        ComputedFields: never
        Insert: {
          clicks?: number
          code: string
          created_at?: string
          created_by?: string | null
          id?: string
          label?: string | null
          target_url: string
        }
        Update: {
          clicks?: number
          code?: string
          created_at?: string
          created_by?: string | null
          id?: string
          label?: string | null
          target_url?: string
        }
        Relationships: []
      }
      site_images: {
        Row: {
          created_at: string
          id: string
          image_url: string
          key: string
          label: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          image_url?: string
          key: string
          label?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string
          key?: string
          label?: string
          updated_at?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          created_at: string
          id: string
          key: string
          site_description_en: string | null
          site_description_es: string | null
          site_title_en: string | null
          site_title_es: string | null
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          key: string
          site_description_en?: string | null
          site_description_es?: string | null
          site_title_en?: string | null
          site_title_es?: string | null
          updated_at?: string
          value: string
        }
        Update: {
          created_at?: string
          id?: string
          key?: string
          site_description_en?: string | null
          site_description_es?: string | null
          site_title_en?: string | null
          site_title_es?: string | null
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      site_visitors: {
        Row: {
          id: string
          last_seen: string | null
        }
        ComputedFields: never
        Insert: {
          id: string
          last_seen?: string | null
        }
        Update: {
          id?: string
          last_seen?: string | null
        }
        Relationships: []
      }
      site_visits: {
        Row: {
          country: string | null
          created_at: string | null
          id: string
          page_url: string
          referrer: string | null
          session_id: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          country?: string | null
          created_at?: string | null
          id?: string
          page_url: string
          referrer?: string | null
          session_id?: string | null
          user_agent?: string | null
        }
        Update: {
          country?: string | null
          created_at?: string | null
          id?: string
          page_url?: string
          referrer?: string | null
          session_id?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      social_media: {
        Row: {
          created_at: string
          icon_name: string
          id: string
          is_active: boolean
          platform: string
          show_in_header: boolean | null
          sort_order: number
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          icon_name?: string
          id?: string
          is_active?: boolean
          platform: string
          show_in_header?: boolean | null
          sort_order?: number
          updated_at?: string
          url?: string
        }
        Update: {
          created_at?: string
          icon_name?: string
          id?: string
          is_active?: boolean
          platform?: string
          show_in_header?: boolean | null
          sort_order?: number
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      tours: {
        Row: {
          allows_open: boolean
          allows_private: boolean
          available_dates: NonNullable<Json>
          available_days: Json | null
          bares_diurnos: string | null
          bares_noturnos: string | null
          carousel_images_json: Json | null
          category: string
          category_de: string | null
          category_en: string | null
          category_es: string | null
          category_fr: string | null
          category_it: string | null
          category_zh_cn: string | null
          category_zh_tw: string | null
          created_at: string
          custom_options_json: Json | null
          difficulty: string | null
          difficulty_de: string | null
          difficulty_en: string | null
          difficulty_es: string | null
          difficulty_fr: string | null
          difficulty_it: string | null
          difficulty_zh_cn: string | null
          difficulty_zh_tw: string | null
          duration: string
          external_url: string | null
          faq_json: Json | null
          faq_json_de: Json | null
          faq_json_en: Json | null
          faq_json_es: Json | null
          faq_json_fr: Json | null
          faq_json_it: Json | null
          faq_json_zh_cn: Json | null
          faq_json_zh_tw: Json | null
          has_afternoon: boolean
          has_morning: boolean
          has_night: boolean
          highlights_json: Json | null
          highlights_json_de: Json | null
          highlights_json_en: Json | null
          highlights_json_es: Json | null
          highlights_json_fr: Json | null
          highlights_json_it: Json | null
          highlights_json_zh_cn: Json | null
          highlights_json_zh_tw: Json | null
          id: string
          image_url: string
          images_json: Json | null
          included_json: Json | null
          included_json_de: Json | null
          included_json_en: Json | null
          included_json_es: Json | null
          included_json_fr: Json | null
          included_json_it: Json | null
          included_json_zh_cn: Json | null
          included_json_zh_tw: Json | null
          is_active: boolean
          is_featured: boolean
          itinerary_json: Json | null
          itinerary_json_de: Json | null
          itinerary_json_en: Json | null
          itinerary_json_es: Json | null
          itinerary_json_fr: Json | null
          itinerary_json_it: Json | null
          itinerary_json_zh_cn: Json | null
          itinerary_json_zh_tw: Json | null
          max_group_size: number
          meeting_point_address: string | null
          meeting_point_address_de: string | null
          meeting_point_address_en: string | null
          meeting_point_address_es: string | null
          meeting_point_address_fr: string | null
          meeting_point_address_it: string | null
          meeting_point_address_zh_cn: string | null
          meeting_point_address_zh_tw: string | null
          meta_description_de: string | null
          meta_description_en: string | null
          meta_description_es: string | null
          meta_description_fr: string | null
          meta_description_it: string | null
          meta_description_pt: string | null
          meta_keywords: string | null
          meta_keywords_es: string | null
          meta_keywords_pt: string | null
          meta_title_de: string | null
          meta_title_en: string | null
          meta_title_es: string | null
          meta_title_fr: string | null
          meta_title_it: string | null
          meta_title_pt: string | null
          price: number
          price_1_person: number | null
          price_2_people: number | null
          price_3_6_people: number | null
          price_7_19_people: number | null
          pricing_model: string | null
          short_description: string
          short_description_de: string | null
          short_description_en: string | null
          short_description_es: string | null
          short_description_fr: string | null
          short_description_it: string | null
          short_description_zh_cn: string | null
          short_description_zh_tw: string | null
          slug: string | null
          sort_order: number
          tiered_pricing_json: Json | null
          title: string
          title_de: string | null
          title_en: string | null
          title_es: string | null
          title_fr: string | null
          title_it: string | null
          title_zh_cn: string | null
          title_zh_tw: string | null
          updated_at: string
          use_custom_options: boolean
          youtube_video_url: string | null
        }
        ComputedFields: never
        Insert: {
          allows_open?: boolean
          allows_private?: boolean
          available_dates?: NonNullable<Json>
          available_days?: Json | null
          bares_diurnos?: string | null
          bares_noturnos?: string | null
          carousel_images_json?: Json | null
          category?: string
          category_de?: string | null
          category_en?: string | null
          category_es?: string | null
          category_fr?: string | null
          category_it?: string | null
          category_zh_cn?: string | null
          category_zh_tw?: string | null
          created_at?: string
          custom_options_json?: Json | null
          difficulty?: string | null
          difficulty_de?: string | null
          difficulty_en?: string | null
          difficulty_es?: string | null
          difficulty_fr?: string | null
          difficulty_it?: string | null
          difficulty_zh_cn?: string | null
          difficulty_zh_tw?: string | null
          duration?: string
          external_url?: string | null
          faq_json?: Json | null
          faq_json_de?: Json | null
          faq_json_en?: Json | null
          faq_json_es?: Json | null
          faq_json_fr?: Json | null
          faq_json_it?: Json | null
          faq_json_zh_cn?: Json | null
          faq_json_zh_tw?: Json | null
          has_afternoon?: boolean
          has_morning?: boolean
          has_night?: boolean
          highlights_json?: Json | null
          highlights_json_de?: Json | null
          highlights_json_en?: Json | null
          highlights_json_es?: Json | null
          highlights_json_fr?: Json | null
          highlights_json_it?: Json | null
          highlights_json_zh_cn?: Json | null
          highlights_json_zh_tw?: Json | null
          id?: string
          image_url?: string
          images_json?: Json | null
          included_json?: Json | null
          included_json_de?: Json | null
          included_json_en?: Json | null
          included_json_es?: Json | null
          included_json_fr?: Json | null
          included_json_it?: Json | null
          included_json_zh_cn?: Json | null
          included_json_zh_tw?: Json | null
          is_active?: boolean
          is_featured?: boolean
          itinerary_json?: Json | null
          itinerary_json_de?: Json | null
          itinerary_json_en?: Json | null
          itinerary_json_es?: Json | null
          itinerary_json_fr?: Json | null
          itinerary_json_it?: Json | null
          itinerary_json_zh_cn?: Json | null
          itinerary_json_zh_tw?: Json | null
          max_group_size?: number
          meeting_point_address?: string | null
          meeting_point_address_de?: string | null
          meeting_point_address_en?: string | null
          meeting_point_address_es?: string | null
          meeting_point_address_fr?: string | null
          meeting_point_address_it?: string | null
          meeting_point_address_zh_cn?: string | null
          meeting_point_address_zh_tw?: string | null
          meta_description_de?: string | null
          meta_description_en?: string | null
          meta_description_es?: string | null
          meta_description_fr?: string | null
          meta_description_it?: string | null
          meta_description_pt?: string | null
          meta_keywords?: string | null
          meta_keywords_es?: string | null
          meta_keywords_pt?: string | null
          meta_title_de?: string | null
          meta_title_en?: string | null
          meta_title_es?: string | null
          meta_title_fr?: string | null
          meta_title_it?: string | null
          meta_title_pt?: string | null
          price?: number
          price_1_person?: number | null
          price_2_people?: number | null
          price_3_6_people?: number | null
          price_7_19_people?: number | null
          pricing_model?: string | null
          short_description?: string
          short_description_de?: string | null
          short_description_en?: string | null
          short_description_es?: string | null
          short_description_fr?: string | null
          short_description_it?: string | null
          short_description_zh_cn?: string | null
          short_description_zh_tw?: string | null
          slug?: string | null
          sort_order?: number
          tiered_pricing_json?: Json | null
          title: string
          title_de?: string | null
          title_en?: string | null
          title_es?: string | null
          title_fr?: string | null
          title_it?: string | null
          title_zh_cn?: string | null
          title_zh_tw?: string | null
          updated_at?: string
          use_custom_options?: boolean
          youtube_video_url?: string | null
        }
        Update: {
          allows_open?: boolean
          allows_private?: boolean
          available_dates?: NonNullable<Json>
          available_days?: Json | null
          bares_diurnos?: string | null
          bares_noturnos?: string | null
          carousel_images_json?: Json | null
          category?: string
          category_de?: string | null
          category_en?: string | null
          category_es?: string | null
          category_fr?: string | null
          category_it?: string | null
          category_zh_cn?: string | null
          category_zh_tw?: string | null
          created_at?: string
          custom_options_json?: Json | null
          difficulty?: string | null
          difficulty_de?: string | null
          difficulty_en?: string | null
          difficulty_es?: string | null
          difficulty_fr?: string | null
          difficulty_it?: string | null
          difficulty_zh_cn?: string | null
          difficulty_zh_tw?: string | null
          duration?: string
          external_url?: string | null
          faq_json?: Json | null
          faq_json_de?: Json | null
          faq_json_en?: Json | null
          faq_json_es?: Json | null
          faq_json_fr?: Json | null
          faq_json_it?: Json | null
          faq_json_zh_cn?: Json | null
          faq_json_zh_tw?: Json | null
          has_afternoon?: boolean
          has_morning?: boolean
          has_night?: boolean
          highlights_json?: Json | null
          highlights_json_de?: Json | null
          highlights_json_en?: Json | null
          highlights_json_es?: Json | null
          highlights_json_fr?: Json | null
          highlights_json_it?: Json | null
          highlights_json_zh_cn?: Json | null
          highlights_json_zh_tw?: Json | null
          id?: string
          image_url?: string
          images_json?: Json | null
          included_json?: Json | null
          included_json_de?: Json | null
          included_json_en?: Json | null
          included_json_es?: Json | null
          included_json_fr?: Json | null
          included_json_it?: Json | null
          included_json_zh_cn?: Json | null
          included_json_zh_tw?: Json | null
          is_active?: boolean
          is_featured?: boolean
          itinerary_json?: Json | null
          itinerary_json_de?: Json | null
          itinerary_json_en?: Json | null
          itinerary_json_es?: Json | null
          itinerary_json_fr?: Json | null
          itinerary_json_it?: Json | null
          itinerary_json_zh_cn?: Json | null
          itinerary_json_zh_tw?: Json | null
          max_group_size?: number
          meeting_point_address?: string | null
          meeting_point_address_de?: string | null
          meeting_point_address_en?: string | null
          meeting_point_address_es?: string | null
          meeting_point_address_fr?: string | null
          meeting_point_address_it?: string | null
          meeting_point_address_zh_cn?: string | null
          meeting_point_address_zh_tw?: string | null
          meta_description_de?: string | null
          meta_description_en?: string | null
          meta_description_es?: string | null
          meta_description_fr?: string | null
          meta_description_it?: string | null
          meta_description_pt?: string | null
          meta_keywords?: string | null
          meta_keywords_es?: string | null
          meta_keywords_pt?: string | null
          meta_title_de?: string | null
          meta_title_en?: string | null
          meta_title_es?: string | null
          meta_title_fr?: string | null
          meta_title_it?: string | null
          meta_title_pt?: string | null
          price?: number
          price_1_person?: number | null
          price_2_people?: number | null
          price_3_6_people?: number | null
          price_7_19_people?: number | null
          pricing_model?: string | null
          short_description?: string
          short_description_de?: string | null
          short_description_en?: string | null
          short_description_es?: string | null
          short_description_fr?: string | null
          short_description_it?: string | null
          short_description_zh_cn?: string | null
          short_description_zh_tw?: string | null
          slug?: string | null
          sort_order?: number
          tiered_pricing_json?: Json | null
          title?: string
          title_de?: string | null
          title_en?: string | null
          title_es?: string | null
          title_fr?: string | null
          title_it?: string | null
          title_zh_cn?: string | null
          title_zh_tw?: string | null
          updated_at?: string
          use_custom_options?: boolean
          youtube_video_url?: string | null
        }
        Relationships: []
      }
      tripadvisor_review_snapshot: {
        Row: {
          id: string
          reviews: NonNullable<Json>
          source_url: string
          synced_at: string
        }
        ComputedFields: never
        Insert: {
          id: string
          reviews: NonNullable<Json>
          source_url: string
          synced_at?: string
        }
        Update: {
          id?: string
          reviews?: NonNullable<Json>
          source_url?: string
          synced_at?: string
        }
        Relationships: []
      }
      tripadvisor_sync_status: {
        Row: {
          id: string
          last_attempt_at: string
          last_error: string | null
          last_success_at: string | null
        }
        ComputedFields: never
        Insert: {
          id: string
          last_attempt_at?: string
          last_error?: string | null
          last_success_at?: string | null
        }
        Update: {
          id?: string
          last_attempt_at?: string
          last_error?: string | null
          last_success_at?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: number
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: number
          role: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: number
          role?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      auto_archive_sales: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      claim_paid_sale_email: {
        Args: { _sale_id: string; _token: string }
        Returns: {
          admin_sent_at: string | null
          attempts: number
          completed_at: string | null
          created_at: string
          customer_sent_at: string | null
          last_error: string | null
          locked_until: string | null
          next_attempt_at: string
          sale_id: string
          token: string
        }[]
        SetofOptions: {
          from: "*"
          to: "paid_sale_email_deliveries"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      claim_pending_stripe_check: {
        Args: { _sale_id: string; _token: string }
        Returns: {
          attempts: number
          completed_at: string | null
          due_at: string
          last_error: string | null
          locked_until: string | null
          next_attempt_at: string
          outcome: string | null
          sale_id: string
          session_id: string
          token: string
        }[]
        SetofOptions: {
          from: "*"
          to: "pending_stripe_checks"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      complete_paid_sale_email: {
        Args: { _sale_id: string }
        Returns: undefined
      }
      count_recent_bookings: {
        Args: { _days?: number; _tour_id: string }
        Returns: number
      }
      dispatch_pending_paid_sale_emails: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      dispatch_pending_stripe_checks: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      enqueue_paid_sale_email: {
        Args: { _sale_id: string }
        Returns: undefined
      }
      enqueue_pending_stripe_check: {
        Args: {
          _customer_email: string
          _sale_ids: string[]
          _session_id: string
        }
        Returns: undefined
      }
      fin_is_football: {
        Args: {
          s: Omit<
            Database["public"]["Tables"]["sales"]["Row"],
            Database["public"]["Tables"]["sales"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
      fin_sync_site_sales: { Args: Record<PropertyKey, never>; Returns: number }
      fin_upsert_from_sale: {
        Args: {
          s: Omit<
            Database["public"]["Tables"]["sales"]["Row"],
            Database["public"]["Tables"]["sales"]["ComputedFields"]
          >
        }
        Returns: undefined
      }
      get_blog_rating_summary: {
        Args: { _post_id: string }
        Returns: {
          average_stars: number
          rating_count: number
        }[]
      }
      get_checkout_sales: {
        Args: { _session_id: string }
        Returns: {
          currency: string
          customer_name: string
          id: string
          is_archived: boolean
          is_paid: boolean
          quantity: number
          selected_date: string
          selected_period: string
          total_price: number
          tour_title: string
        }[]
      }
      get_public_match_inventory: {
        Args: { _match_ids: string[] }
        Returns: {
          available_spots: number
          match_id: string
          max_per_purchase: number
          sold_count_local: number
        }[]
      }
      get_sales_by_ids: {
        Args: { _ids: string[] }
        Returns: {
          created_at: string | null
          currency: string | null
          customer_email: string
          customer_name: string
          customer_phone: string | null
          emails_sent: boolean
          id: string
          is_archived: boolean | null
          is_cancelled: boolean | null
          is_paid: boolean | null
          is_private: boolean | null
          passengers_json: Json | null
          payment_link: string | null
          provider: string | null
          quantity: number | null
          selected_date: string | null
          selected_period: string | null
          total_price: number | null
          tour_id: string
          tour_slug: string | null
          tour_title: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "sales"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      has_role:
        | {
            Args: {
              _role: Database["public"]["Enums"]["app_role"]
              _user_id: string
            }
            Returns: boolean
          }
        | { Args: { _role: string; _user_id: string }; Returns: boolean }
      is_fin_admin: { Args: { _user_id: string }; Returns: boolean }
      my_roles: { Args: Record<PropertyKey, never>; Returns: string[] }
      recent_sales_public: {
        Args: { _hours?: number; _tour_id: string }
        Returns: {
          created_at: string
          customer_name: string
        }[]
      }
      register_short_link_click: { Args: { _code: string }; Returns: string }
      set_checkout_passengers: {
        Args: { _passengers: Json; _sale_id: string; _session_id: string }
        Returns: undefined
      }
      set_sale_passengers: {
        Args: { _id: string; _passengers: Json }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "user"
      fin_origem: "site" | "manual"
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
      fin_origem: ["site", "manual"],
    },
  },
} as const
