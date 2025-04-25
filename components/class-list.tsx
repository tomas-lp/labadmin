"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Trash2, Users, Clock, User, Building } from "lucide-react"
import type { Class } from "@/types/class"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle } from "lucide-react"

interface ClassListProps {
  classes: Class[]
  onDeleteClass: (classId: number) => void
}

export function ClassList({ classes, onDeleteClass }: ClassListProps) {
  // Función para formatear la hora
  const formatTime = (time: string) => {
    return time.substring(0, 5) // Obtener solo HH:MM
  }

  if (classes.length === 0) {
    return (
      <Alert className="mb-4">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>No hay clases programadas</AlertTitle>
        <AlertDescription>
          No hay clases programadas para este día. Utilice el botón "Añadir Clase" para programar una nueva clase.
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="space-y-6">
      {classes.map((cls) => (
        <Card key={cls.id} className="w-full">
          <CardHeader className="pb-2">
            <div className="flex justify-between items-start">
              <CardTitle className="text-xl">{cls.subject_name}</CardTitle>
              <Button variant="ghost" size="icon" onClick={() => onDeleteClass(cls.id)}>
                <Trash2 className="h-5 w-5 text-red-500" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Building className="h-4 w-4 text-muted-foreground" />
                <span>Laboratorio: {cls.room_name}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span>
                  Horario: {formatTime(cls.start_time)} - {formatTime(cls.end_time)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <span>Profesor: {cls.teacher_name}</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span>Cantidad de alumnos: {cls.student_count}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
