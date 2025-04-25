import { createServerSupabaseClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const computerId = params.id
    const { status } = await request.json()

    if (!status) {
      return NextResponse.json({ error: "El estado es requerido" }, { status: 400 })
    }

    // Mapear los estados en español a inglés para la base de datos
    let dbStatus = status
    if (status === "Activo") dbStatus = "Active"
    if (status === "Mantenimiento") dbStatus = "Maintenance"
    if (status === "Desconectado") dbStatus = "Offline"

    const supabase = createServerSupabaseClient()

    // Actualizar el estado de la computadora
    const { data, error } = await supabase
      .from("computers")
      .update({ status: dbStatus })
      .eq("id", computerId)
      .select("*, rooms(id, name, description)")
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Mapear el estado de inglés a español para la respuesta
    let uiStatus = data.status
    if (data.status === "Active") uiStatus = "Activo"
    if (data.status === "Maintenance") uiStatus = "Mantenimiento"
    if (data.status === "Offline") uiStatus = "Desconectado"

    return NextResponse.json({
      ...data,
      status: uiStatus,
      room: data.rooms,
      rooms: undefined,
    })
  } catch (error) {
    console.error("Error actualizando el estado de la computadora:", error)
    return NextResponse.json({ error: "Error al actualizar el estado de la computadora" }, { status: 500 })
  }
}
