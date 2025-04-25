"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Computer, Room } from "@/types/computer"
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"

interface AddComputerFormProps {
  onAddComputer: (computer: Omit<Computer, "id" | "programs">) => void
}

export function AddComputerForm({ onAddComputer }: AddComputerFormProps) {
  const [computer, setComputer] = useState({
    name: "",
    status: "Activo",
    room_id: "",
  })
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  // Obtener salas desde la API
  useEffect(() => {
    async function fetchRooms() {
      try {
        const response = await fetch("/api/rooms")

        if (!response.ok) {
          throw new Error("Error al cargar las salas")
        }

        const data = await response.json()
        setRooms(data)

        // Establecer la primera sala como seleccionada por defecto
        if (data.length > 0 && !computer.room_id) {
          setComputer((prev) => ({ ...prev, room_id: data[0].id.toString() }))
        }
      } catch (error) {
        console.error("Error al cargar las salas:", error)
        toast({
          title: "Error",
          description: "Error al cargar las salas. Por favor, inténtelo de nuevo.",
          variant: "destructive",
        })
      }
    }

    fetchRooms()
  }, [toast, computer.room_id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (computer.name && computer.status && computer.room_id) {
      try {
        setLoading(true)

        const response = await fetch("/api/computers", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...computer,
            room_id: Number.parseInt(computer.room_id),
          }),
        })

        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.error || "Error al añadir la computadora")
        }

        const newComputer = await response.json()
        onAddComputer(newComputer)

        setComputer({
          name: "",
          status: "Activo",
          room_id: computer.room_id, // Mantener la misma sala seleccionada
        })

        toast({
          title: "Computadora Añadida",
          description: `Se ha añadido correctamente ${newComputer.name} al sistema`,
        })
      } catch (error) {
        console.error("Error al añadir la computadora:", error)
        toast({
          title: "Error",
          description:
            error instanceof Error ? error.message : "Error al añadir la computadora. Por favor, inténtelo de nuevo.",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-4">
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="computer-name" className="text-right">
            Nombre
          </Label>
          <Input
            id="computer-name"
            value={computer.name}
            onChange={(e) => setComputer({ ...computer, name: e.target.value })}
            className="col-span-3"
            placeholder="ej. Computadora-04"
            required
          />
        </div>
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="computer-room" className="text-right">
            Sala
          </Label>
          <Select
            value={computer.room_id}
            onValueChange={(value) => setComputer({ ...computer, room_id: value })}
            required
          >
            <SelectTrigger id="computer-room" className="col-span-3">
              <SelectValue placeholder="Seleccionar sala" />
            </SelectTrigger>
            <SelectContent>
              {rooms.map((room) => (
                <SelectItem key={room.id} value={room.id.toString()}>
                  {room.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="computer-status" className="text-right">
            Estado
          </Label>
          <Select value={computer.status} onValueChange={(value) => setComputer({ ...computer, status: value })}>
            <SelectTrigger id="computer-status" className="col-span-3">
              <SelectValue placeholder="Seleccionar estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Activo">Activo</SelectItem>
              <SelectItem value="Mantenimiento">Mantenimiento</SelectItem>
              <SelectItem value="Desconectado">Desconectado</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Añadiendo...
            </>
          ) : (
            "Añadir Computadora"
          )}
        </Button>
      </div>
    </form>
  )
}
