import { useState, useEffect } from "react"
import type { Task } from "@/types/task"
import { toast } from "sonner"
import { useAuth } from "./use-auth"
import { getTasks, createTask, editTask as updateTask, deleteTask as deleteTaskById } from "@/services/tasksService"

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  // Cargar tareas desde la API al iniciar
  useEffect(() => {
    async function fetchTasks() {
      try {
        setLoading(true)
        const response = await getTasks()
        
        setTasks(response)
      } catch (error) {
        console.error("Error al cargar las tareas:", error)
        toast.error("No se pudieron cargar las tareas. Por favor, inténtelo de nuevo más tarde.")
      } finally {
        setLoading(false)
      }
    }

    fetchTasks()
  }, [])

  // Añadir una nueva tarea
  const addTask = async (title: string, description: string) => {
    if (!user) {
      toast.error("Error. Sesión no iniciada.")
      return false
    }
    
    if (!title || !description) {
      toast.error("El título y la descripción son requeridos")
      return false
    }
    
    try {
      const response = await createTask(title, description, user.id)

      // Añadir al principio para mantener el orden de más reciente a más antigua
      // (solo si no está completada)
      setTasks([response, ...tasks])

      toast("Tarea creada")

      return true
    } catch (error) {
      console.error("Error al crear la tarea:", error)
      toast.error("No se pudo crear la tarea. Por favor, inténtelo de nuevo más tarde.")
      return false
    }
  }

  // Eliminar una tarea
  const deleteTask = async (taskId: number) => {
    try {
      await deleteTaskById(taskId)

      setTasks(tasks.filter((task) => task.id !== taskId))

      toast("Tarea eliminada")
    } catch (error) {
      console.error("Error al eliminar la tarea:", error)
      toast.error("No se pudo eliminar la tarea. Por favor, inténtelo de nuevo más tarde.")
    }
  }

  // Editar una tarea
  const editTask = async (taskId: number, updates: { title?: string; description?: string }) => {
    try {
      const response = await updateTask(taskId, updates)

      // Actualizar la tarea en el estado
      setTasks(tasks.map((task) => (task.id === taskId ? response : task)))

      toast("Tarea actualizada")

      return true
    } catch (error) {
      console.error("Error al actualizar la tarea:", error)
      toast.error("No se pudo actualizar la tarea. Por favor, inténtelo de nuevo más tarde.")
      return false
    }
  }

  // Marcar una tarea como completada o no completada
  const toggleTaskCompletion = async (taskId: number, completed: boolean) => {
    try {
      const response = await updateTask(taskId, { completed })

      // Actualizar la tarea en el estado y reordenar
      const updatedTasks = tasks.filter((task) => task.id !== taskId)

      // Si la tarea se marca como completada, añadirla al final
      // Si se marca como no completada, añadirla al principio de las no completadas
      if (completed) {
        updatedTasks.push(response)
      } else {
        // Encontrar el índice donde insertar la tarea no completada
        const incompleteTasksCount = updatedTasks.filter((t) => !t.completed).length
        updatedTasks.splice(incompleteTasksCount, 0, response)
      }

      setTasks(updatedTasks)

      toast(completed ? "Tarea completada" : "Tarea pendiente")

      return true
    } catch (error) {
      console.error("Error al actualizar el estado de la tarea:", error)
      toast.error("No se pudo actualizar el estado de la tarea. Por favor, inténtelo de nuevo más tarde.")
      return false
    }
  }

  return {
    tasks,
    loading,
    addTask,
    deleteTask,
    editTask,
    toggleTaskCompletion,
  }
}