import { Task } from "@/types/task";
import supabase from "@/utils/supabase";

export async function getTasks(): Promise<Task[]> {
  try {
    const { data: tasks, error } = await supabase
      .from("tasks")
      .select("*, user:users (id, name)")
      .order("completed", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return tasks.map(task => ({
      id: task.id,
      title: task.title,
      description: task.description,
      completed: task.completed,
      created_at: task.created_at,
      updated_at: task.updated_at,
      user_id: task.user.id,
      user_name: task.user.name,
    }));
  } catch (error) {
    console.error("Error al obtener las tareas:", error);
    throw error;
  }
}

export async function createTask(taskTitle: string, taskDescription: string, userId: string) {
  try {
    if (!taskTitle || !taskDescription) {
      throw new Error("El título y la descripción son requeridos");
    }

    const { data: task, error } = await supabase
      .from("tasks")
      .insert({ title: taskTitle, description: taskDescription, user_id: userId })
      .select("*, user:users (id, name)")
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return {
      id: task.id,
      title: task.title,
      description: task.description,
      completed: task.completed,
      created_at: task.created_at,
      updated_at: task.updated_at,
      user_id: task.user.id,
      user_name: task.user.name,
    };
  } catch (error) {
    console.error("Error al crear la tarea:", error);
    throw error;
  }
}

export async function deleteTask(taskId: number) {
  try {
    const { error } = await supabase.from("tasks").delete().eq("id", taskId);

    if (error) {
      throw new Error(error.message);
    }

    return true;
  } catch (error) {
    console.error("Error al eliminar la tarea:", error);
    throw error;
  }
}

export async function editTask(taskId: number, updates: { title?: string; description?: string; completed?: boolean }) {
  try {
    if (!updates.title && !updates.description && updates.completed === undefined) {
      throw new Error("No se proporcionaron datos para actualizar");
    }

    const updateData: { title?: string; description?: string; completed?: boolean } = {};
    if (updates.title !== undefined) updateData.title = updates.title;
    if (updates.description !== undefined) updateData.description = updates.description;
    if (updates.completed !== undefined) updateData.completed = updates.completed;

    const { data: task, error } = await supabase
      .from("tasks")
      .update(updateData)
      .eq("id", taskId)
      .select("*, user:users (id, name)")
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return {
      id: task.id,
      title: task.title,
      description: task.description,
      completed: task.completed,
      created_at: task.created_at,
      updated_at: task.updated_at,
      user_id: task.user.id,
      user_name: task.user.name,
    };
  } catch (error) {
    console.error("Error al actualizar la tarea:", error);
    throw error;
  }
}
