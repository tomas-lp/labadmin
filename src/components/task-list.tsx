"use client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Trash2, Clock, Edit, CheckCircle, Circle, User } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import type { Task } from "@/types/task"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle } from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface TaskListProps {
  tasks: Task[]
  onDeleteTask: (taskId: number) => void
  onEditTask: (task: Task) => void
  onToggleCompletion: (taskId: number, completed: boolean) => void
}

export function TaskList({ tasks, onDeleteTask, onEditTask, onToggleCompletion }: TaskListProps) {
  if (tasks.length === 0) {
    return (
      <Alert className="mb-4">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>No hay tareas</AlertTitle>
        <AlertDescription>
          No se han agregado tareas para el personal del laboratorio. Utilice el formulario para añadir nuevas tareas.
        </AlertDescription>
      </Alert>
    )
  }

  // Separar tareas completadas y pendientes para mostrarlas en grupos
  const pendingTasks = tasks.filter((task) => !task.completed)
  const completedTasks = tasks.filter((task) => task.completed)

  return (
    <div className="space-y-6">
      {/* Tareas pendientes */}
      {pendingTasks.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Tareas pendientes</h3>
          {pendingTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onDeleteTask={onDeleteTask}
              onEditTask={onEditTask}
              onToggleCompletion={onToggleCompletion}
            />
          ))}
        </div>
      )}

      {/* Tareas completadas */}
      {completedTasks.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Tareas completadas</h3>
          {completedTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onDeleteTask={onDeleteTask}
              onEditTask={onEditTask}
              onToggleCompletion={onToggleCompletion}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// Componente para cada tarjeta de tarea
function TaskCard({
  task,
  onDeleteTask,
  onEditTask,
  onToggleCompletion,
}: {
  task: Task
  onDeleteTask: (taskId: number) => void
  onEditTask: (task: Task) => void
  onToggleCompletion: (taskId: number, completed: boolean) => void
}) {
  return (
    <Card key={task.id} className={`w-full ${task.completed ? "bg-muted/30" : ""}`}>
      <CardHeader className="pb-2">
        <div className="flex flex-col-reverse items-center lg:flex-row lg:justify-between lg:items-start">
          <div className="w-full lg:flex-1 lg:w-auto">
            <div className="flex flex-col items-start lg:items-center gap-2 lg:flex-row">
              <CardTitle className={`text-xl ${task.completed ? "line-through text-muted-foreground" : ""}`}>
                {task.title}
              </CardTitle>
              {task.completed && (
                <Badge variant="outline" className="mb-2 lg:ml-2 lg:mb-0 bg-green-50 text-green-700 border-green-200">
                  Completada
                </Badge>
              )}
            </div>
            <CardDescription className="flex flex-col text-sm">
              <div className="flex items-center">
                <User className="h-4 w-4 mr-1" />
                Creada por: {task.user_name}
              </div>
              <div className="flex items-center">
                <Clock className="h-4 w-4 mr-1" />
                {format(new Date(task.created_at), "d 'de' MMMM 'de' yyyy, HH:mm", { locale: es })}
              </div>
            </CardDescription>
          </div>
          <div className="flex items-center space-x-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onToggleCompletion(task.id, !task.completed)}
              title={task.completed ? "Marcar como pendiente" : "Marcar como completada"}
            >
              {task.completed ? <CheckCircle className="h-5 w-5 text-green-500" /> : <Circle className="h-5 w-5" />}
            </Button>
            <Button variant="ghost" size="icon" onClick={() => onEditTask(task)} title="Editar tarea">
              <Edit className="h-5 w-5 text-blue-500" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => onDeleteTask(task.id)} title="Eliminar tarea">
              <Trash2 className="h-5 w-5 text-red-500" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className={`whitespace-pre-wrap ${task.completed ? "text-muted-foreground" : ""}`}>{task.description}</div>
      </CardContent>
    </Card>
  )
}
