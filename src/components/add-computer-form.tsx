import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Computer } from "@/types/computer"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"
import { useComputers } from "@/hooks/use-computers"

interface AddComputerFormProps {
  onAddComputer: (computer: Computer) => void
}

export function AddComputerForm({ onAddComputer }: AddComputerFormProps) {
  const [computer, setComputer] = useState({
    name: "",
    status: "Activo",
    room_id: "",
    row_number: "",
    column_number: "",
  })
  const [loading, setLoading] = useState(false)
  const { addComputer, rooms } = useComputers()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (computer.name && computer.status && computer.room_id && computer.row_number && computer.column_number) {
      try {
        setLoading(true)

        const response = await addComputer(
          computer.name,
          computer.status,
          Number.parseInt(computer.room_id),
          Number.parseInt(computer.row_number),
          Number.parseInt(computer.column_number)
        )

        if (response?.success) {
          onAddComputer(response.data)

          setComputer({
            name: "",
            status: "Activo",
            room_id: computer.room_id, // Mantener la misma sala seleccionada
            row_number: "",
            column_number: "",
          })
        }
      } catch (error) {
        console.error("Error al añadir la computadora:", error)
        toast("Error al añadir la computadora. Por favor, inténtelo de nuevo.")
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
              <SelectItem value="Desconectado">Desconectado</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="computer-row" className="text-right">
            Fila
          </Label>
          <Input
            id="computer-row"
            type="number"
            value={computer.row_number}
            onChange={(e) => setComputer({ ...computer, row_number: e.target.value })}
            className="col-span-3"
            placeholder="ej. 1"
            required
          />
        </div>
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="computer-column" className="text-right">
            Columna
          </Label>
          <Input
            id="computer-column"
            type="number"
            value={computer.column_number}
            onChange={(e) => setComputer({ ...computer, column_number: e.target.value })}
            className="col-span-3"
            placeholder="ej. 2"
            required
          />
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
