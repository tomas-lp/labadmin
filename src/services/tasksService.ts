import supabase from "@/utils/supabase";

export async function getTasks() {
  try {
    const { data: tasks, error } = await supabase
      .from("tasks")
      .select("*")
      .order("completed", { ascending: true })
      .order("created_at", { ascending: false })

    if (error) {
      throw new Error(error.message);
    }

    return tasks;
  } catch (error) {
    console.error("Error al obtener las tareas:", error)
    throw error;
  }
}

export async function createTask(taskTitle: string, taskDescription: string) {
  try {
    if (!taskTitle || !taskDescription) {
      throw new Error("El título y la descripción son requeridos")
    }

    const { data, error } = await supabase.from("tasks").insert({ title: taskTitle, description: taskDescription }).select().single()

    if (error) {
      throw new Error(error.message)
    }

    return data;
  } catch (error) {
    console.error("Error al crear la tarea:", error)
    throw error;
  }
}

export async function deleteTask(taskId: number) {
  try {
    const { error } = await supabase.from("tasks").delete().eq("id", taskId)

    if (error) {
      throw new Error(error.message);
    }

    return true;
  } catch (error) {
    console.error("Error al eliminar la tarea:", error)
    throw error;
  }
}

export async function editTask(taskId: number, updates: { title?: string; description?: string; completed?: boolean }) {
  try {
    // Validar que al menos un campo para actualizar esté presente
    if (!updates.title && !updates.description && updates.completed === undefined) {
      throw new Error("No se proporcionaron datos para actualizar")
    }

    // Construir objeto de actualización solo con los campos proporcionados
    const updateData: { title?: string; description?: string; completed?: boolean } = {}
    if (updates.title !== undefined) updateData.title = updates.title
    if (updates.description !== undefined) updateData.description = updates.description
    if (updates.completed !== undefined) updateData.completed = updates.completed

    const { data, error } = await supabase.from("tasks").update(updateData).eq("id", taskId).select().single()

    if (error) {
      throw new Error(error.message);
    }

    return data;
  } catch (error) {
    console.error("Error al actualizar la tarea:", error)
    throw error;
  }
}
