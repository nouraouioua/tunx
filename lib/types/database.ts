export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          display_name: string | null
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          display_name?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          display_name?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      markets: {
        Row: {
          symbol: string
          name: string
          base: string
          quote: string
          price: number
          change_24h: number
          market_cap: number | null
          volume_24h: number | null
          icon_url: string | null
          updated_at: string
        }
        Insert: {
          symbol: string
          name: string
          base: string
          quote: string
          price: number
          change_24h?: number
          market_cap?: number | null
          volume_24h?: number | null
          icon_url?: string | null
          updated_at?: string
        }
        Update: {
          symbol?: string
          name?: string
          base?: string
          quote?: string
          price?: number
          change_24h?: number
          market_cap?: number | null
          volume_24h?: number | null
          icon_url?: string | null
          updated_at?: string
        }
      }
      watchlists: {
        Row: {
          id: string
          user_id: string
          symbol: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          symbol: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          symbol?: string
          created_at?: string
        }
      }
      holdings: {
        Row: {
          id: string
          user_id: string
          symbol: string
          quantity: number
          avg_cost: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          symbol: string
          quantity: number
          avg_cost: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          symbol?: string
          quantity?: number
          avg_cost?: number
          created_at?: string
          updated_at?: string
        }
      }
      orders: {
        Row: {
          id: string
          user_id: string
          symbol: string
          side: 'buy' | 'sell'
          type: string
          quantity: number
          price: number | null
          total: number
          status: 'pending' | 'filled' | 'cancelled' | 'failed'
          created_at: string
          filled_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          symbol: string
          side: 'buy' | 'sell'
          type?: string
          quantity: number
          price?: number | null
          total: number
          status?: 'pending' | 'filled' | 'cancelled' | 'failed'
          created_at?: string
          filled_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          symbol?: string
          side?: 'buy' | 'sell'
          type?: string
          quantity?: number
          price?: number | null
          total?: number
          status?: 'pending' | 'filled' | 'cancelled' | 'failed'
          created_at?: string
          filled_at?: string | null
        }
      }
      transfers: {
        Row: {
          id: string
          user_id: string
          asset: string
          amount: number
          direction: 'deposit' | 'withdraw'
          status: 'pending' | 'completed' | 'failed'
          created_at: string
          completed_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          asset: string
          amount: number
          direction: 'deposit' | 'withdraw'
          status?: 'pending' | 'completed' | 'failed'
          created_at?: string
          completed_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          asset?: string
          amount?: number
          direction?: 'deposit' | 'withdraw'
          status?: 'pending' | 'completed' | 'failed'
          created_at?: string
          completed_at?: string | null
        }
      }
      balances: {
        Row: {
          id: string
          user_id: string
          asset: string
          amount: number
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          asset: string
          amount: number
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          asset?: string
          amount?: number
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
