import { useState, useEffect } from "react"
import type { Class } from "@/types/class"
import { toast } from "sonner"
import { format, addDays, subDays, addWeeks, subWeeks } from "date-fns"
import { getClassesByDate, addClass as createClass, deleteClass as deleteClassById } from "@/services/classesService"

export function useClasses() {
  const [classes, setClasses] = useState<Class[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())

  // Cargar clases para la fecha seleccionada
  useEffect(() => {
    async function fetchClasses() {
      try {
        setLoading(true)
        const formattedDate = format(selectedDate, "yyyy-MM-dd")
        const response = await getClassesByDate(formattedDate);

        setClasses(response)
      } catch (error) {
        console.error("Error al cargar las clases:", error)
        toast.error("No se pudieron cargar las clases. Por favor, inténtelo de nuevo más tarde.")
      } finally {
        setLoading(false)
      }
    }

    fetchClasses()
  }, [selectedDate])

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

  const goToDay = (date: Date) => {
    setSelectedDate(date);
  }

  // Añadir una nueva clase
  const addClass = async (subject_name: string, room_id: number, class_date: Date, start_time: string, end_time: string, teacher_name: string, student_count: number) => {
    try {
      const response = await createClass(subject_name, room_id, class_date, start_time, end_time, teacher_name, student_count)
      setClasses([response, ...classes])

      toast("Clase creada")

      return true
    } catch (error) {
      console.error("Error al crear la clase:", error)
      if (error instanceof Error) {
        toast.error(error.message)
      }
      return false
    }
  }

  // Eliminar una clase
  const deleteClass = async (classId: number) => {
    try {
      await deleteClassById(classId)

      setClasses(classes.filter((cls) => cls.id !== classId))

      toast("Clase eliminada")
    } catch (error) {
      console.error("Error al eliminar la clase:", error)
      toast.error("No se pudo eliminar la clase. Por favor, inténtelo de nuevo más tarde.")
    }
  }

  return {
    classes,
    loading,
    selectedDate,
    goToDay,
    goToNextDay,
    goToPreviousDay,
    goToNextWeek,
    goToPreviousWeek,
    addClass,
    deleteClass,
  }
}