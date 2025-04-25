import { createServerSupabaseClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function DELETE(_request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const taskId = params.id

    const supabase = createServerSupabaseClient()

    const { error } = await supabase.from("tasks").delete().eq("id", taskId)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error al eliminar la tarea:", error)
    return NextResponse.json({ error: "Error al eliminar la tarea" }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const taskId = params.id
    const updates = await request.json()

    // Validar que al menos un campo para actualizar esté presente
    if (!updates.title && !updates.description && updates.completed === undefined) {
      return NextResponse.json({ error: "No se proporcionaron datos para actualizar" }, { status: 400 })
    }

    const supabase = createServerSupabaseClient()

    // Construir objeto de actualización solo con los campos proporcionados
    const updateData: { title?: string; description?: string; completed?: boolean } = {}
    if (updates.title !== undefined) updateData.title = updates.title
    if (updates.description !== undefined) updateData.description = updates.description
    if (updates.completed !== undefined) updateData.completed = updates.completed

    const { data, error } = await supabase.from("tasks").update(updateData).eq("id", taskId).select().single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("Error al actualizar la tarea:", error)
    return NextResponse.json({ error: "Error al actualizar la tarea" }, { status: 500 })
  }
}
