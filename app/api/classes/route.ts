import { createServerSupabaseClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url)
    const date = url.searchParams.get("date")

    if (!date) {
      return NextResponse.json({ error: "Se requiere una fecha" }, { status: 400 })
    }

    const supabase = createServerSupabaseClient()

    const { data: classes, error } = await supabase
      .from("classes")
      .select("*, rooms(id, name)")
      .eq("class_date", date)
      .order("start_time")

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Transformar los datos para incluir el nombre de la sala
    const formattedClasses = classes.map((cls) => ({
      ...cls,
      room_name: cls.rooms?.name,
      rooms: undefined,
    }))

    return NextResponse.json(formattedClasses)
  } catch (error) {
    console.error("Error al obtener las clases:", error)
    return NextResponse.json({ error: "Error al obtener las clases" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { subject_name, room_id, class_date, start_time, end_time, teacher_name, student_count } =
      await request.json()

    // Validar campos requeridos
    if (
      !subject_name ||
      !room_id ||
      !class_date ||
      !start_time ||
      !end_time ||
      !teacher_name ||
      student_count === undefined
    ) {
      return NextResponse.json({ error: "Todos los campos son requeridos" }, { status: 400 })
    }

    const supabase = createServerSupabaseClient()

    // Verificar si la sala existe
    const { data: room, error: roomError } = await supabase.from("rooms").select("id, name").eq("id", room_id).single()

    if (roomError || !room) {
      return NextResponse.json({ error: "La sala seleccionada no existe" }, { status: 400 })
    }

    // Verificar si hay conflictos de horario en la misma sala
    const { data: conflicts, error: conflictError } = await supabase
      .from("classes")
      .select("id")
      .eq("room_id", room_id)
      .eq("class_date", class_date)
      .filter("start_time", "lt", end_time)
      .filter("end_time", "gt", start_time)

    if (conflictError) {
      return NextResponse.json({ error: conflictError.message }, { status: 500 })
    }

    if (conflicts && conflicts.length > 0) {
      return NextResponse.json(
        {
          error: "Existe un conflicto de horario en esta sala. Por favor, seleccione otro horario u otra sala.",
        },
        { status: 400 },
      )
    }

    // Insertar la nueva clase
    const { data, error } = await supabase
      .from("classes")
      .insert({
        subject_name,
        room_id,
        class_date,
        start_time,
        end_time,
        teacher_name,
        student_count,
      })
      .select("*")
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({
      ...data,
      room_name: room.name,
    })
  } catch (error) {
    console.error("Error al crear la clase:", error)
    return NextResponse.json({ error: "Error al crear la clase" }, { status: 500 })
  }
}
