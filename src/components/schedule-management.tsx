import { useState } from "react"
import { useIsMobile } from "@/hooks/use-mobile"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { ClassList } from "@/components/class-list"
import { AddClassForm } from "@/components/add-class-form"
import { useClasses } from "@/hooks/use-classes"
import { Loader2, Plus, ChevronLeft, ChevronRight, AlertTriangle, ChevronsLeft, ChevronsRight } from "lucide-react"
import { format, addDays } from "date-fns"
import { es } from "date-fns/locale"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

export function ScheduleManagement() {
  const {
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
  } = useClasses()
  const [addClassDialogOpen, setAddClassDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [classToDelete, setClassToDelete] = useState<number | null>(null)
  const isMobile = useIsMobile();

  const handleAddClass = async (newClass: { subject_name: string, room_id: number, start_time: string, end_time: string, teacher_name: string, student_count: number }) => {
    const success = await addClass(newClass.subject_name, newClass.room_id, selectedDate, newClass.start_time, newClass.end_time, newClass.teacher_name, newClass.student_count)
    if (success) {
      setAddClassDialogOpen(false)
    }
    return success
  }

  const handleDeleteClick = (classId: number) => {
    setClassToDelete(classId)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    if (classToDelete !== null) {
      await deleteClass(classToDelete)
      setClassToDelete(null)
    }
    setDeleteDialogOpen(false)
  }

  // Generar los días para la navegación
  const getDaysForNavigation = () => {
    const days = []
    
    if (isMobile) {
      days.push(selectedDate);
      return days
    }

    for (let i = -2; i <= 2; i++) {
      days.push(addDays(selectedDate, i))
    }
    return days
  }

  const formatDateForDisplay = (date: Date) => {
    return format(date, "d MMM", { locale: es }).toUpperCase()
  }

  const formatFullDate = (date: Date) => {
    return format(date, "EEEE, d 'de' MMMM 'de' yyyy", { locale: es })
  }

  return (
    <div>
      {/* Navegación de días - Siempre visible */}
      <div className="flex justify-center items-center mb-6">
        {/* Botón para semana anterior */}
        <Button variant="outline" size="icon" onClick={goToPreviousWeek} title="Semana anterior">
          <ChevronsLeft className="h-4 w-4" />
        </Button>

        {/* Botón para día anterior */}
        <Button variant="outline" size="icon" onClick={goToPreviousDay} className="ml-1">
          <ChevronLeft className="h-4 w-4" />
        </Button>

        <div className="flex space-x-2 mx-4">
          {getDaysForNavigation().map((day, index) => {
            const isSelected = format(day, "yyyy-MM-dd") === format(selectedDate, "yyyy-MM-dd")
            return (
              <button
                key={index}
                className={`px-4 py-2 rounded-md text-center min-w-[90px] cursor-pointer transition-colors
                  ${isSelected ? "bg-primary text-primary-foreground font-bold" : "bg-muted hover:bg-muted/80"}`}
                onClick={() => goToDay(day)}
              >
                {formatDateForDisplay(day)}
              </button>
            )
          })}
        </div>

        {/* Botón para día siguiente */}
        <Button variant="outline" size="icon" onClick={goToNextDay} className="mr-1">
          <ChevronRight className="h-4 w-4" />
        </Button>

        {/* Botón para semana siguiente */}
        <Button variant="outline" size="icon" onClick={goToNextWeek} title="Semana siguiente">
          <ChevronsRight className="h-4 w-4" />
        </Button>
      </div>

      <h2 className="text-xl font-semibold mb-4 text-center capitalize">{formatFullDate(selectedDate)}</h2>

      <div className="mb-6 flex justify-end">
        <Button onClick={() => setAddClassDialogOpen(true)} className="w-full lg:w-auto">
          <Plus className="mr-2 h-4 w-4" /> Añadir Clase
        </Button>
      </div>

      {/* Contenido de clases - Solo esta parte muestra el indicador de carga */}
      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[300px] bg-muted/20 rounded-lg border border-dashed">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="mt-2 text-muted-foreground">Cargando horarios...</p>
        </div>
      ) : (
        <ClassList classes={classes} onDeleteClass={handleDeleteClick} />
      )}

      {/* Diálogo para añadir clase */}
      <Dialog open={addClassDialogOpen} onOpenChange={setAddClassDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Añadir Nueva Clase</DialogTitle>
            <DialogDescription>Programar una nueva clase para el {formatFullDate(selectedDate)}</DialogDescription>
          </DialogHeader>
          <AddClassForm selectedDate={selectedDate} onAddClass={handleAddClass} />
        </DialogContent>
      </Dialog>

      {/* Diálogo de confirmación para eliminar clase */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center">
              <AlertTriangle className="h-5 w-5 text-red-500 mr-2" />
              Confirmar eliminación
            </AlertDialogTitle>
            <AlertDialogDescription>
              ¿Está seguro de que desea eliminar esta clase? Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
