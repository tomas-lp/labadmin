"use client"

import { useState } from "react"
import { TaskList } from "@/components/task-list"
import { AddTaskForm } from "@/components/add-task-form"
import { EditTaskForm } from "@/components/edit-task-form"
import { useTasks } from "@/hooks/use-tasks"
import { Loader2, Plus, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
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
import type { Task } from "@/types/task"

export function TaskManagement() {
  const { tasks, loading, addTask, deleteTask, editTask, toggleTaskCompletion } = useTasks()
  const [addTaskDialogOpen, setAddTaskDialogOpen] = useState(false)
  const [editTaskDialogOpen, setEditTaskDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null)
  const [taskToDelete, setTaskToDelete] = useState<number | null>(null)

  const handleAddTask = async (title: string, description: string) => {
    const success = await addTask(title, description)
    if (success) {
      setAddTaskDialogOpen(false) // Cerrar el diálogo después de añadir
    }
    return success
  }

  const handleEditTask = async (taskId: number, updates: { title: string; description: string }) => {
    const success = await editTask(taskId, updates)
    if (success) {
      setEditTaskDialogOpen(false) // Cerrar el diálogo después de editar
      setTaskToEdit(null)
    }
    return success
  }

  const handleEditClick = (task: Task) => {
    setTaskToEdit(task)
    setEditTaskDialogOpen(true)
  }

  const handleDeleteClick = (taskId: number) => {
    setTaskToDelete(taskId)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    if (taskToDelete !== null) {
      await deleteTask(taskToDelete)
      setTaskToDelete(null)
    }
    setDeleteDialogOpen(false)
  }

  const handleToggleCompletion = async (taskId: number, completed: boolean) => {
    await toggleTaskCompletion(taskId, completed)
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mt-2 text-muted-foreground">Cargando tareas...</p>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6 flex justify-end">
        <Button onClick={() => setAddTaskDialogOpen(true)} className="w-full lg:w-auto">
          <Plus className="mr-2 h-4 w-4" /> Añadir Tarea
        </Button>
      </div>

      <TaskList
        tasks={tasks}
        onDeleteTask={handleDeleteClick}
        onEditTask={handleEditClick}
        onToggleCompletion={handleToggleCompletion}
      />

      {/* Diálogo para añadir tarea */}
      <Dialog open={addTaskDialogOpen} onOpenChange={setAddTaskDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Añadir Nueva Tarea</DialogTitle>
            <DialogDescription>Crear una nueva tarea para el personal del laboratorio</DialogDescription>
          </DialogHeader>
          <AddTaskForm onAddTask={handleAddTask} />
        </DialogContent>
      </Dialog>

      {/* Diálogo para editar tarea */}
      <Dialog open={editTaskDialogOpen} onOpenChange={setEditTaskDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Editar Tarea</DialogTitle>
            <DialogDescription>Modificar los detalles de la tarea</DialogDescription>
          </DialogHeader>
          {taskToEdit && <EditTaskForm task={taskToEdit} onEditTask={handleEditTask} />}
        </DialogContent>
      </Dialog>

      {/* Diálogo de confirmación para eliminar tarea */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center">
              <AlertTriangle className="h-5 w-5 text-red-500 mr-2" />
              Confirmar eliminación
            </AlertDialogTitle>
            <AlertDialogDescription>
              ¿Está seguro de que desea eliminar esta tarea? Esta acción no se puede deshacer.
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
