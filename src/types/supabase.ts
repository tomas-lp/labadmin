export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      computers: {
        Row: {
          id: number
          name: string
          location: string
          status: "Activo" | "Mantenimiento" | "Desconectado"
          room_id: number
        }
        Insert: {
          id?: number
          name: string
          location: string
          status: "Activo" | "Mantenimiento" | "Desconectado"
          room_id: number
        }
        Update: {
          id?: number
          name?: string
          location?: string
          status?: "Activo" | "Mantenimiento" | "Desconectado"
          room_id?: number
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
          computer_id: string
          program_id: number
        }
        Insert: {
          id?: number
          computer_id: string
          program_id: number
        }
        Update: {
          id?: number
          computer_id?: string
          program_id?: number
        }
      }
      rooms: {
        Row: {
          id: number
          name: string
          description: string | null
        }
        Insert: {
          id?: number
          name: string
          description?: string | null
        }
        Update: {
          id?: number
          name?: string
          description?: string | null
        }
      }
    }
  }
}
