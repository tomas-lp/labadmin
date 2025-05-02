export interface Program {
  id: number
  name: string
  version: string
}

export interface Room {
  id: number
  name: string
  description: string | null
}

export interface Computer {
  id: number
  name: string
  location?: string
  status: "Activo" | "Mantenimiento" | "Desconectado"
  room_id: number
  room?: Room
  programs: Program[]
}
