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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      appointments: {
        Row: {
          appointment_date: string
          appointment_time: string
          booked_by: string | null
          checked_in_at: string | null
          clinic_id: string
          completed_at: string | null
          created_at: string
          id: string
          notes: string | null
          patient_email: string | null
          patient_name: string
          patient_phone: string | null
          queue_number: number
          status: string
          tracking_token: string
          updated_at: string
        }
        Insert: {
          appointment_date: string
          appointment_time: string
          booked_by?: string | null
          checked_in_at?: string | null
          clinic_id: string
          completed_at?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          patient_email?: string | null
          patient_name: string
          patient_phone?: string | null
          queue_number?: number
          status?: string
          tracking_token?: string
          updated_at?: string
        }
        Update: {
          appointment_date?: string
          appointment_time?: string
          booked_by?: string | null
          checked_in_at?: string | null
          clinic_id?: string
          completed_at?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          patient_email?: string | null
          patient_name?: string
          patient_phone?: string | null
          queue_number?: number
          status?: string
          tracking_token?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_clinic_id_fkey"
            columns: ["clinic_id"]
            isOneToOne: false
            referencedRelation: "clinics"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          changes: Json | null
          created_at: string
          id: string
          performed_by: string
          performed_by_role: string
          target_id: string
          target_type: string
        }
        Insert: {
          action: string
          changes?: Json | null
          created_at?: string
          id?: string
          performed_by: string
          performed_by_role?: string
          target_id: string
          target_type: string
        }
        Update: {
          action?: string
          changes?: Json | null
          created_at?: string
          id?: string
          performed_by?: string
          performed_by_role?: string
          target_id?: string
          target_type?: string
        }
        Relationships: []
      }
      bus_bookings: {
        Row: {
          bus_id: string
          confirmed_by_driver: boolean
          created_at: string
          id: string
          parent_phone: string | null
          parent_user_id: string
          seat_number: number | null
          status: string
          student_name: string
          updated_at: string
        }
        Insert: {
          bus_id: string
          confirmed_by_driver?: boolean
          created_at?: string
          id?: string
          parent_phone?: string | null
          parent_user_id: string
          seat_number?: number | null
          status?: string
          student_name: string
          updated_at?: string
        }
        Update: {
          bus_id?: string
          confirmed_by_driver?: boolean
          created_at?: string
          id?: string
          parent_phone?: string | null
          parent_user_id?: string
          seat_number?: number | null
          status?: string
          student_name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bus_bookings_bus_id_fkey"
            columns: ["bus_id"]
            isOneToOne: false
            referencedRelation: "school_buses"
            referencedColumns: ["id"]
          },
        ]
      }
      clinics: {
        Row: {
          address: string | null
          created_at: string
          description: string | null
          home_visit_price: number | null
          home_visits_enabled: boolean
          id: string
          license_url: string | null
          logo_url: string | null
          max_patients_per_day: number | null
          name: string
          phone: string | null
          slot_duration_minutes: number
          specialty: string | null
          status: string
          type: string
          updated_at: string
          user_id: string
          working_hours: Json | null
          zone: string | null
        }
        Insert: {
          address?: string | null
          created_at?: string
          description?: string | null
          home_visit_price?: number | null
          home_visits_enabled?: boolean
          id?: string
          license_url?: string | null
          logo_url?: string | null
          max_patients_per_day?: number | null
          name: string
          phone?: string | null
          slot_duration_minutes?: number
          specialty?: string | null
          status?: string
          type?: string
          updated_at?: string
          user_id: string
          working_hours?: Json | null
          zone?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string
          description?: string | null
          home_visit_price?: number | null
          home_visits_enabled?: boolean
          id?: string
          license_url?: string | null
          logo_url?: string | null
          max_patients_per_day?: number | null
          name?: string
          phone?: string | null
          slot_duration_minutes?: number
          specialty?: string | null
          status?: string
          type?: string
          updated_at?: string
          user_id?: string
          working_hours?: Json | null
          zone?: string | null
        }
        Relationships: []
      }
      courier_profiles: {
        Row: {
          created_at: string
          criminal_record_url: string | null
          delivery_price: number | null
          id: string
          id_back_url: string | null
          id_front_url: string | null
          id_number: string | null
          is_available: boolean
          license_url: string | null
          updated_at: string
          user_id: string
          vehicle_type: string | null
        }
        Insert: {
          created_at?: string
          criminal_record_url?: string | null
          delivery_price?: number | null
          id?: string
          id_back_url?: string | null
          id_front_url?: string | null
          id_number?: string | null
          is_available?: boolean
          license_url?: string | null
          updated_at?: string
          user_id: string
          vehicle_type?: string | null
        }
        Update: {
          created_at?: string
          criminal_record_url?: string | null
          delivery_price?: number | null
          id?: string
          id_back_url?: string | null
          id_front_url?: string | null
          id_number?: string | null
          is_available?: boolean
          license_url?: string | null
          updated_at?: string
          user_id?: string
          vehicle_type?: string | null
        }
        Relationships: []
      }
      craftsman_orders: {
        Row: {
          commission: number
          craftsman_id: string
          created_at: string
          customer_id: string
          customer_refund: number
          description: string | null
          id: string
          order_number: string
          service_id: string | null
          status: string
          total_price: number
          updated_at: string
        }
        Insert: {
          commission?: number
          craftsman_id: string
          created_at?: string
          customer_id: string
          customer_refund?: number
          description?: string | null
          id?: string
          order_number?: string
          service_id?: string | null
          status?: string
          total_price?: number
          updated_at?: string
        }
        Update: {
          commission?: number
          craftsman_id?: string
          created_at?: string
          customer_id?: string
          customer_refund?: number
          description?: string | null
          id?: string
          order_number?: string
          service_id?: string | null
          status?: string
          total_price?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "craftsman_orders_craftsman_id_fkey"
            columns: ["craftsman_id"]
            isOneToOne: false
            referencedRelation: "craftsman_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "craftsman_orders_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "craftsman_services"
            referencedColumns: ["id"]
          },
        ]
      }
      craftsman_profiles: {
        Row: {
          bio: string | null
          craft_type: string
          created_at: string
          id: string
          portfolio_images: string[] | null
          residence_area: string | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          bio?: string | null
          craft_type?: string
          created_at?: string
          id?: string
          portfolio_images?: string[] | null
          residence_area?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          bio?: string | null
          craft_type?: string
          created_at?: string
          id?: string
          portfolio_images?: string[] | null
          residence_area?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      craftsman_services: {
        Row: {
          craftsman_id: string
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          price_per_unit: number
          pricing_unit: string
          service_name: string
          updated_at: string
        }
        Insert: {
          craftsman_id: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          price_per_unit?: number
          pricing_unit?: string
          service_name: string
          updated_at?: string
        }
        Update: {
          craftsman_id?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          price_per_unit?: number
          pricing_unit?: string
          service_name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "craftsman_services_craftsman_id_fkey"
            columns: ["craftsman_id"]
            isOneToOne: false
            referencedRelation: "craftsman_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      craftsman_subscriptions: {
        Row: {
          amount_paid: number
          created_at: string
          expires_at: string
          id: string
          starts_at: string
          user_id: string
        }
        Insert: {
          amount_paid?: number
          created_at?: string
          expires_at?: string
          id?: string
          starts_at?: string
          user_id: string
        }
        Update: {
          amount_paid?: number
          created_at?: string
          expires_at?: string
          id?: string
          starts_at?: string
          user_id?: string
        }
        Relationships: []
      }
      featured_ads: {
        Row: {
          created_at: string
          created_by: string
          ends_at: string | null
          id: string
          image_url: string | null
          is_active: boolean
          link_url: string | null
          merchant_id: string | null
          position: string
          price_paid: number | null
          starts_at: string | null
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by: string
          ends_at?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          link_url?: string | null
          merchant_id?: string | null
          position?: string
          price_paid?: number | null
          starts_at?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          ends_at?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          link_url?: string | null
          merchant_id?: string | null
          position?: string
          price_paid?: number | null
          starts_at?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      medical_records: {
        Row: {
          appointment_id: string | null
          clinic_id: string
          conditions: string[] | null
          created_at: string
          created_by: string
          diagnosis: string | null
          id: string
          notes: string | null
          patient_email: string | null
          patient_name: string
          patient_phone: string | null
          prescription: string | null
          updated_at: string
        }
        Insert: {
          appointment_id?: string | null
          clinic_id: string
          conditions?: string[] | null
          created_at?: string
          created_by: string
          diagnosis?: string | null
          id?: string
          notes?: string | null
          patient_email?: string | null
          patient_name: string
          patient_phone?: string | null
          prescription?: string | null
          updated_at?: string
        }
        Update: {
          appointment_id?: string | null
          clinic_id?: string
          conditions?: string[] | null
          created_at?: string
          created_by?: string
          diagnosis?: string | null
          id?: string
          notes?: string | null
          patient_email?: string | null
          patient_name?: string
          patient_phone?: string | null
          prescription?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "medical_records_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medical_records_clinic_id_fkey"
            columns: ["clinic_id"]
            isOneToOne: false
            referencedRelation: "clinics"
            referencedColumns: ["id"]
          },
        ]
      }
      merchant_profiles: {
        Row: {
          address: string | null
          category: string | null
          cover_url: string | null
          created_at: string
          id: string
          id_front_url: string | null
          lat: number | null
          lng: number | null
          logo_url: string | null
          store_description: string | null
          store_front_url: string | null
          store_name: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          address?: string | null
          category?: string | null
          cover_url?: string | null
          created_at?: string
          id?: string
          id_front_url?: string | null
          lat?: number | null
          lng?: number | null
          logo_url?: string | null
          store_description?: string | null
          store_front_url?: string | null
          store_name?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: string | null
          category?: string | null
          cover_url?: string | null
          created_at?: string
          id?: string
          id_front_url?: string | null
          lat?: number | null
          lng?: number | null
          logo_url?: string | null
          store_description?: string | null
          store_front_url?: string | null
          store_name?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string
          created_at: string
          id: string
          is_read: boolean
          metadata: Json | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          body: string
          created_at?: string
          id?: string
          is_read?: boolean
          metadata?: Json | null
          title: string
          type?: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          is_read?: boolean
          metadata?: Json | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          accepted_at: string | null
          cancel_reason: string | null
          cancelled_at: string | null
          courier_id: string | null
          created_at: string
          customer_id: string
          delivered_at: string | null
          delivery_address: string | null
          delivery_fee: number
          delivery_lat: number | null
          delivery_lng: number | null
          delivery_village: string | null
          estimated_delivery_minutes: number | null
          id: string
          items: Json
          merchant_id: string
          notes: string | null
          order_number: string
          picked_up_at: string | null
          requested_courier_id: string | null
          status: string
          subtotal: number
          total: number
          updated_at: string
          zone: string | null
        }
        Insert: {
          accepted_at?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          courier_id?: string | null
          created_at?: string
          customer_id: string
          delivered_at?: string | null
          delivery_address?: string | null
          delivery_fee?: number
          delivery_lat?: number | null
          delivery_lng?: number | null
          delivery_village?: string | null
          estimated_delivery_minutes?: number | null
          id?: string
          items?: Json
          merchant_id: string
          notes?: string | null
          order_number?: string
          picked_up_at?: string | null
          requested_courier_id?: string | null
          status?: string
          subtotal?: number
          total?: number
          updated_at?: string
          zone?: string | null
        }
        Update: {
          accepted_at?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          courier_id?: string | null
          created_at?: string
          customer_id?: string
          delivered_at?: string | null
          delivery_address?: string | null
          delivery_fee?: number
          delivery_lat?: number | null
          delivery_lng?: number | null
          delivery_village?: string | null
          estimated_delivery_minutes?: number | null
          id?: string
          items?: Json
          merchant_id?: string
          notes?: string | null
          order_number?: string
          picked_up_at?: string | null
          requested_courier_id?: string | null
          status?: string
          subtotal?: number
          total?: number
          updated_at?: string
          zone?: string | null
        }
        Relationships: []
      }

      shipping_rates: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          rate: number
          updated_at: string
          village: string
          zone: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          rate: number
          updated_at?: string
          village: string
          zone?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          rate?: number
          updated_at?: string
          village?: string
          zone?: string
        }
        Relationships: []
      }
      product_offers: {
        Row: {
          created_at: string
          discount_amount: number | null
          discount_percent: number | null
          ends_at: string | null
          id: string
          is_active: boolean
          merchant_id: string
          name: string
          product_ids: string[]
          related_product_ids: string[] | null
          starts_at: string | null
          type: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          discount_amount?: number | null
          discount_percent?: number | null
          ends_at?: string | null
          id?: string
          is_active?: boolean
          merchant_id: string
          name: string
          product_ids?: string[]
          related_product_ids?: string[] | null
          starts_at?: string | null
          type?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          discount_amount?: number | null
          discount_percent?: number | null
          ends_at?: string | null
          id?: string
          is_active?: boolean
          merchant_id?: string
          name?: string
          product_ids?: string[]
          related_product_ids?: string[] | null
          starts_at?: string | null
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          approval_status: string
          category: string | null
          colors: string[] | null
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          images: string[] | null
          is_available: boolean
          merchant_id: string
          name: string
          original_price: number | null
          price: number
          sizes: string[] | null
          updated_at: string
          weight: string | null
        }
        Insert: {
          approval_status?: string
          category?: string | null
          colors?: string[] | null
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          images?: string[] | null
          is_available?: boolean
          merchant_id: string
          name: string
          original_price?: number | null
          price?: number
          sizes?: string[] | null
          updated_at?: string
          weight?: string | null
        }
        Update: {
          approval_status?: string
          category?: string | null
          colors?: string[] | null
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          images?: string[] | null
          is_available?: boolean
          merchant_id?: string
          name?: string
          original_price?: number | null
          price?: number
          sizes?: string[] | null
          updated_at?: string
          weight?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          account_type: string
          approval_status: string
          avatar_url: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          national_id: string | null
          onboarding_completed: boolean
          phone: string | null
          updated_at: string
          user_id: string
          zone: string | null
        }
        Insert: {
          account_type?: string
          approval_status?: string
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          national_id?: string | null
          onboarding_completed?: boolean
          phone?: string | null
          updated_at?: string
          user_id: string
          zone?: string | null
        }
        Update: {
          account_type?: string
          approval_status?: string
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          national_id?: string | null
          onboarding_completed?: boolean
          phone?: string | null
          updated_at?: string
          user_id?: string
          zone?: string | null
        }
        Relationships: []
      }
      real_estate_listings: {
        Row: {
          area: number | null
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          is_premium: boolean
          location: string | null
          price: number
          rooms: number | null
          status: string
          title: string
          type: string
          updated_at: string
          user_id: string
          zone: string | null
        }
        Insert: {
          area?: number | null
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_premium?: boolean
          location?: string | null
          price?: number
          rooms?: number | null
          status?: string
          title: string
          type?: string
          updated_at?: string
          user_id: string
          zone?: string | null
        }
        Update: {
          area?: number | null
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_premium?: boolean
          location?: string | null
          price?: number
          rooms?: number | null
          status?: string
          title?: string
          type?: string
          updated_at?: string
          user_id?: string
          zone?: string | null
        }
        Relationships: []
      }
      reviews: {
        Row: {
          comment: string | null
          created_at: string
          id: string
          rating: number
          target_id: string
          target_type: string
          user_id: string
        }
        Insert: {
          comment?: string | null
          created_at?: string
          id?: string
          rating?: number
          target_id: string
          target_type?: string
          user_id: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          id?: string
          rating?: number
          target_id?: string
          target_type?: string
          user_id?: string
        }
        Relationships: []
      }
      school_buses: {
        Row: {
          bus_name: string
          created_at: string
          id: string
          image_url: string | null
          monthly_fee_expires_at: string | null
          monthly_fee_paid: boolean
          phone: string | null
          price_per_seat: number
          route_description: string | null
          school_name: string | null
          status: string
          total_seats: number
          updated_at: string
          user_id: string
          zone: string | null
        }
        Insert: {
          bus_name: string
          created_at?: string
          id?: string
          image_url?: string | null
          monthly_fee_expires_at?: string | null
          monthly_fee_paid?: boolean
          phone?: string | null
          price_per_seat?: number
          route_description?: string | null
          school_name?: string | null
          status?: string
          total_seats?: number
          updated_at?: string
          user_id: string
          zone?: string | null
        }
        Update: {
          bus_name?: string
          created_at?: string
          id?: string
          image_url?: string | null
          monthly_fee_expires_at?: string | null
          monthly_fee_paid?: boolean
          phone?: string | null
          price_per_seat?: number
          route_description?: string | null
          school_name?: string | null
          status?: string
          total_seats?: number
          updated_at?: string
          user_id?: string
          zone?: string | null
        }
        Relationships: []
      }
      topup_requests: {
        Row: {
          admin_notes: string | null
          amount: number
          created_at: string
          id: string
          payment_method: string
          receipt_url: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          user_id: string
        }
        Insert: {
          admin_notes?: string | null
          amount: number
          created_at?: string
          id?: string
          payment_method?: string
          receipt_url?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id: string
        }
        Update: {
          admin_notes?: string | null
          amount?: number
          created_at?: string
          id?: string
          payment_method?: string
          receipt_url?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vehicles: {
        Row: {
          brand: string | null
          created_at: string
          description: string | null
          fuel_type: string | null
          id: string
          image_url: string | null
          is_premium: boolean
          location: string | null
          mileage: number | null
          model: string | null
          price: number
          status: string
          title: string
          type: string
          updated_at: string
          user_id: string
          year: number | null
          zone: string | null
        }
        Insert: {
          brand?: string | null
          created_at?: string
          description?: string | null
          fuel_type?: string | null
          id?: string
          image_url?: string | null
          is_premium?: boolean
          location?: string | null
          mileage?: number | null
          model?: string | null
          price?: number
          status?: string
          title: string
          type?: string
          updated_at?: string
          user_id: string
          year?: number | null
          zone?: string | null
        }
        Update: {
          brand?: string | null
          created_at?: string
          description?: string | null
          fuel_type?: string | null
          id?: string
          image_url?: string | null
          is_premium?: boolean
          location?: string | null
          mileage?: number | null
          model?: string | null
          price?: number
          status?: string
          title?: string
          type?: string
          updated_at?: string
          user_id?: string
          year?: number | null
          zone?: string | null
        }
        Relationships: []
      }
      wallet_transactions: {
        Row: {
          amount: number
          balance_after: number
          created_at: string
          description: string | null
          id: string
          type: string
          user_id: string
          wallet_id: string
        }
        Insert: {
          amount: number
          balance_after: number
          created_at?: string
          description?: string | null
          id?: string
          type: string
          user_id: string
          wallet_id: string
        }
        Update: {
          amount?: number
          balance_after?: number
          created_at?: string
          description?: string | null
          id?: string
          type?: string
          user_id?: string
          wallet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_transactions_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      wallets: {
        Row: {
          balance: number
          created_at: string
          id: string
          min_threshold: number
          updated_at: string
          user_id: string
        }
        Insert: {
          balance?: number
          created_at?: string
          id?: string
          min_threshold?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          created_at?: string
          id?: string
          min_threshold?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      available_couriers: {
        Row: {
          delivery_price: number | null
          full_name: string | null
          is_available: boolean | null
          phone: string | null
          user_id: string | null
          vehicle_type: string | null
          zone: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role:
        | "admin"
        | "moderator"
        | "user"
        | "merchant"
        | "courier"
        | "craftsman"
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
  public: {
    Enums: {
      app_role: [
        "admin",
        "moderator",
        "user",
        "merchant",
        "courier",
        "craftsman",
      ],
    },
  },
} as const
