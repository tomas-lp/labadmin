"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Loader2 } from "lucide-react"
import type { Task } from "@/types/task"

interface EditTaskFormProps {
  task: Task
  onEditTask: (taskId: number, updates: { title: string; description: string }) => Promise<boolean>
}

export function EditTaskForm({ task, onEditTask }: EditTaskFormProps) {
  const [title, setTitle] = useState(task.title)
  const [description, setDescription] = useState(task.description)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (title && description) {
      setLoading(true)

      const success = await onEditTask(task.id, { title, description })

      setLoading(false)
      return success
    }
    return false
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="edit-task-title">Título</Label>
        <Input
          id="edit-task-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ej. Actualizar software en laboratorio A"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="edit-task-description">Descripción</Label>
        <Textarea
          id="edit-task-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Detalles de la tarea..."
          className="min-h-[150px]"
          required
        />
      </div>
      <div className="flex justify-end">
        <Button type="submit" disabled={loading || !title || !description}>
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Actualizando...
            </>
          ) : (
            "Actualizar Tarea"
          )}
        </Button>
      </div>
    </form>
  )
}
