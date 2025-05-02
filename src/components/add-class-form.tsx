import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { format } from "date-fns"
import { useComputers } from "@/hooks/use-computers"

interface AddClassFormProps {
  selectedDate: Date
  onAddClass: (newClass: any) => Promise<boolean>
}

export function AddClassForm({ selectedDate, onAddClass }: AddClassFormProps) {
  const [classData, setClassData] = useState({
    subject_name: "",
    room_id: "",
    start_time: "",
    end_time: "",
    teacher_name: "",
    student_count: "",
  })
  const [loading, setLoading] = useState(false)
  const { rooms } = useComputers()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validar que todos los campos estén completos
    if (
      !classData.subject_name ||
      !classData.room_id ||
      !classData.start_time ||
      !classData.end_time ||
      !classData.teacher_name ||
      !classData.student_count
    ) {
      toast.error("Todos los campos son obligatorios")
      return
    }

    // Validar que la cantidad de alumnos sea un número positivo
    const studentCount = Number.parseInt(classData.student_count)
    if (isNaN(studentCount) || studentCount <= 0) {
      toast.error("La cantidad de alumnos debe ser un número positivo")
      return
    }

    // Validar que la hora de inicio sea anterior a la hora de fin
    if (classData.start_time >= classData.end_time) {
      toast.error("La hora de inicio debe ser anterior a la hora de fin")
      return
    }

    try {
      setLoading(true)

      const success = await onAddClass({
        subject_name: classData.subject_name,
        room_id: Number.parseInt(classData.room_id),
        class_date: format(selectedDate, "yyyy-MM-dd"),
        start_time: classData.start_time,
        end_time: classData.end_time,
        teacher_name: classData.teacher_name,
        student_count: studentCount,
      })

      if (success) {
        // Limpiar el formulario
        setClassData({
          subject_name: "",
          room_id: rooms.length > 0 ? rooms[0].id.toString() : "",
          start_time: "",
          end_time: "",
          teacher_name: "",
          student_count: "",
        })
      }
    } catch (error) {
      console.error("Error al añadir la clase:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="subject-name">Nombre de la Asignatura</Label>
        <Input
          id="subject-name"
          value={classData.subject_name}
          onChange={(e) => setClassData({ ...classData, subject_name: e.target.value })}
          placeholder="Ej. Programación en Python"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="room-id">Laboratorio</Label>
        <Select
          value={classData.room_id}
          onValueChange={(value) => setClassData({ ...classData, room_id: value })}
          required
        >
          <SelectTrigger id="room-id">
            <SelectValue placeholder="Seleccionar laboratorio" />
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

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="start-time">Hora de Inicio</Label>
          <Input
            id="start-time"
            type="time"
            value={classData.start_time}
            onChange={(e) => setClassData({ ...classData, start_time: e.target.value })}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="end-time">Hora de Fin</Label>
          <Input
            id="end-time"
            type="time"
            value={classData.end_time}
            onChange={(e) => setClassData({ ...classData, end_time: e.target.value })}
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="teacher-name">Profesor</Label>
        <Input
          id="teacher-name"
          value={classData.teacher_name}
          onChange={(e) => setClassData({ ...classData, teacher_name: e.target.value })}
          placeholder="Ej. Dr. Juan Pérez"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="student-count">Cantidad de Alumnos</Label>
        <Input
          id="student-count"
          type="number"
          min="1"
          value={classData.student_count}
          onChange={(e) => setClassData({ ...classData, student_count: e.target.value })}
          placeholder="Ej. 25"
          required
        />
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Añadiendo...
            </>
          ) : (
            "Añadir Clase"
          )}
        </Button>
      </div>
    </form>
  )
}
