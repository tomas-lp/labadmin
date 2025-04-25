"use client"

import { useState, useEffect } from "react"
import type { Task } from "@/types/task"
import { useToast } from "@/hooks/use-toast"

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  // Cargar tareas desde la API al iniciar
  useEffect(() => {
    async function fetchTasks() {
      try {
        setLoading(true)
        const response = await fetch("/api/tasks")

        if (!response.ok) {
          throw new Error("Error al cargar las tareas")
        }

        const data = await response.json()
        setTasks(data)
      } catch (error) {
        console.error("Error al cargar las tareas:", error)
        toast({
          title: "Error",
          description: "No se pudieron cargar las tareas. Por favor, inténtelo de nuevo más tarde.",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchTasks()
  }, [toast])

  // Añadir una nueva tarea
  const addTask = async (title: string, description: string) => {
    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title, description }),
      })

      if (!response.ok) {
        throw new Error("Error al crear la tarea")
      }

      const newTask = await response.json()

      // Añadir al principio para mantener el orden de más reciente a más antigua
      // (solo si no está completada)
      setTasks([newTask, ...tasks])

      toast({
        title: "Tarea creada",
        description: "La tarea se ha creado correctamente.",
      })

      return true
    } catch (error) {
      console.error("Error al crear la tarea:", error)
      toast({
        title: "Error",
        description: "No se pudo crear la tarea. Por favor, inténtelo de nuevo más tarde.",
        variant: "destructive",
      })
      return false
    }
  }

  // Eliminar una tarea
  const deleteTask = async (taskId: number) => {
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        throw new Error("Error al eliminar la tarea")
      }

      setTasks(tasks.filter((task) => task.id !== taskId))

      toast({
        title: "Tarea eliminada",
        description: "La tarea se ha eliminado correctamente.",
      })
    } catch (error) {
      console.error("Error al eliminar la tarea:", error)
      toast({
        title: "Error",
        description: "No se pudo eliminar la tarea. Por favor, inténtelo de nuevo más tarde.",
        variant: "destructive",
      })
    }
  }

  // Editar una tarea
  const editTask = async (taskId: number, updates: { title?: string; description?: string }) => {
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updates),
      })

      if (!response.ok) {
        throw new Error("Error al actualizar la tarea")
      }

      const updatedTask = await response.json()

      // Actualizar la tarea en el estado
      setTasks(tasks.map((task) => (task.id === taskId ? updatedTask : task)))

      toast({
        title: "Tarea actualizada",
        description: "La tarea se ha actualizado correctamente.",
      })

      return true
    } catch (error) {
      console.error("Error al actualizar la tarea:", error)
      toast({
        title: "Error",
        description: "No se pudo actualizar la tarea. Por favor, inténtelo de nuevo más tarde.",
        variant: "destructive",
      })
      return false
    }
  }

  // Marcar una tarea como completada o no completada
  const toggleTaskCompletion = async (taskId: number, completed: boolean) => {
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ completed }),
      })

      if (!response.ok) {
        throw new Error("Error al actualizar el estado de la tarea")
      }

      const updatedTask = await response.json()

      // Actualizar la tarea en el estado y reordenar
      const updatedTasks = tasks.filter((task) => task.id !== taskId)

      // Si la tarea se marca como completada, añadirla al final
      // Si se marca como no completada, añadirla al principio de las no completadas
      if (completed) {
        updatedTasks.push(updatedTask)
      } else {
        // Encontrar el índice donde insertar la tarea no completada
        const incompleteTasksCount = updatedTasks.filter((t) => !t.completed).length
        updatedTasks.splice(incompleteTasksCount, 0, updatedTask)
      }

      setTasks(updatedTasks)

      toast({
        title: completed ? "Tarea completada" : "Tarea pendiente",
        description: `La tarea se ha marcado como ${completed ? "completada" : "pendiente"}.`,
      })

      return true
    } catch (error) {
      console.error("Error al actualizar el estado de la tarea:", error)
      toast({
        title: "Error",
        description: "No se pudo actualizar el estado de la tarea. Por favor, inténtelo de nuevo más tarde.",
        variant: "destructive",
      })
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
