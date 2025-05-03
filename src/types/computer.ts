export interface Program {
  id: number
  name: string
  version: string
}

export interface Room {
  id: number
  name: string
  description: string | null
  total_rows: number
  total_columns: number
}

export interface Computer {
  id: number
  name: string
  location?: string
  status: "Activo" | "Desconectado"
  room_id: number
  row_number: number
  column_number: number
  room?: Room
  programs: Program[]
}
