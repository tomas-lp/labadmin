export interface Program {
  id: string
  name: string
  version: string
}

export interface Room {
  id: number
  name: string
  description: string | null
}

export interface Computer {
  id: string
  name: string
  location?: string
  status: "Activo" | "Mantenimiento" | "Desconectado"
  room_id: number
  room?: Room
  programs: Program[]
}
