export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      computers: {
        Row: {
          id: number
          name: string
          location: string
          status: "Activo" | "Desconectado"
          room_id: number
          row_number: number
          column_number: number
        }
        Insert: {
          id?: number
          name: string
          location: string
          status: "Activo" | "Desconectado"
          room_id: number
          row_number: number
          column_number: number
        }
        Update: {
          id?: number
          name?: string
          location?: string
          status?: "Activo" | "Desconectado"
          room_id?: number
          row_number?: number
          column_number?: number
        }
      }
      programs: {
        Row: {
          id: number
          name: string
          version: string
        }
        Insert: {
          id?: number
          name: string
          version: string
        }
        Update: {
          id?: number
          name?: string
          version?: string
        }
      }
      computer_programs: {
        Row: {
          id: number
          computer_id: number
          program_id: number
        }
        Insert: {
          id?: number
          computer_id: number
          program_id: number
        }
        Update: {
          id?: number
          computer_id?: number
          program_id?: number
        }
      }
      rooms: {
        Row: {
          id: number
          name: string
          description: string | null
          total_rows: number
          total_columns: number
        }
        Insert: {
          id?: number
          name: string
          description?: string | null
          total_rows: number
          total_columns: number
        }
        Update: {
          id?: number
          name?: string
          description?: string | null
          total_rows?: number
          total_columns?: number
        }
      }
    }
  }
}
