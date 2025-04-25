"use client"

import { useState, useEffect } from "react"
import type { Class } from "@/types/class"
import { useToast } from "@/hooks/use-toast"
import { format, addDays, subDays, addWeeks, subWeeks } from "date-fns"

export function useClasses() {
  const [classes, setClasses] = useState<Class[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const { toast } = useToast()

  // Cargar clases para la fecha seleccionada
  useEffect(() => {
    async function fetchClasses() {
      try {
        setLoading(true)
        const formattedDate = format(selectedDate, "yyyy-MM-dd")
        const response = await fetch(`/api/classes?date=${formattedDate}`)

        if (!response.ok) {
          throw new Error("Error al cargar las clases")
        }

        const data = await response.json()
        setClasses(data)
      } catch (error) {
        console.error("Error al cargar las clases:", error)
        toast({
          title: "Error",
          description: "No se pudieron cargar las clases. Por favor, inténtelo de nuevo más tarde.",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchClasses()
  }, [selectedDate, toast])

  // Navegar al día siguiente
  const goToNextDay = () => {
    setSelectedDate(addDays(selectedDate, 1))
  }

  // Navegar al día anterior
  const goToPreviousDay = () => {
    setSelectedDate(subDays(selectedDate, 1))
  }

  // Navegar a la semana siguiente
  const goToNextWeek = () => {
    setSelectedDate(addWeeks(selectedDate, 1))
  }

  // Navegar a la semana anterior
  const goToPreviousWeek = () => {
    setSelectedDate(subWeeks(selectedDate, 1))
  }

  // Añadir una nueva clase
  const addClass = async (newClass: Omit<Class, "id" | "created_at" | "room_name">) => {
    try {
      const response = await fetch("/api/classes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newClass),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Error al crear la clase")
      }

      const createdClass = await response.json()
      setClasses([...classes, createdClass])

      toast({
        title: "Clase creada",
        description: "La clase se ha creado correctamente.",
      })

      return true
    } catch (error) {
      console.error("Error al crear la clase:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Error al crear la clase. Por favor, inténtelo de nuevo.",
        variant: "destructive",
      })
      return false
    }
  }

  // Eliminar una clase
  const deleteClass = async (classId: number) => {
    try {
      const response = await fetch(`/api/classes/${classId}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        throw new Error("Error al eliminar la clase")
      }

      setClasses(classes.filter((cls) => cls.id !== classId))

      toast({
        title: "Clase eliminada",
        description: "La clase se ha eliminado correctamente.",
      })
    } catch (error) {
      console.error("Error al eliminar la clase:", error)
      toast({
        title: "Error",
        description: "No se pudo eliminar la clase. Por favor, inténtelo de nuevo más tarde.",
        variant: "destructive",
      })
    }
  }

  return {
    classes,
    loading,
    selectedDate,
    goToNextDay,
    goToPreviousDay,
    goToNextWeek,
    goToPreviousWeek,
    addClass,
    deleteClass,
  }
}
