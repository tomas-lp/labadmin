import { createServerSupabaseClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url)
    const roomId = url.searchParams.get("roomId")

    const supabase = createServerSupabaseClient()

    // Build query
    let query = supabase.from("computers").select("*, rooms(id, name, description)")

    // Filter by room if provided
    if (roomId) {
      query = query.eq("room_id", roomId)
    }

    // Execute query
    const { data: computers, error: computersError } = await query

    if (computersError) {
      return NextResponse.json({ error: computersError.message }, { status: 500 })
    }

    // For each computer, get its programs
    const computersWithPrograms = await Promise.all(
      computers.map(async (computer) => {
        const { data: computerPrograms, error: programsError } = await supabase
          .from("computer_programs")
          .select("program_id")
          .eq("computer_id", computer.id)

        if (programsError) {
          return {
            ...computer,
            room: computer.rooms,
            rooms: undefined,
            programs: [],
          }
        }

        if (computerPrograms.length === 0) {
          return {
            ...computer,
            room: computer.rooms,
            rooms: undefined,
            programs: [],
          }
        }

        const programIds = computerPrograms.map((cp) => cp.program_id)

        const { data: programs, error: programsDataError } = await supabase
          .from("programs")
          .select("*")
          .in("id", programIds)

        if (programsDataError) {
          return {
            ...computer,
            room: computer.rooms,
            rooms: undefined,
            programs: [],
          }
        }

        return {
          ...computer,
          room: computer.rooms,
          rooms: undefined,
          programs: programs.map((program) => ({
            id: `p${program.id}`,
            name: program.name,
            version: program.version,
          })),
        }
      }),
    )

    return NextResponse.json(computersWithPrograms)
  } catch (error) {
    console.error("Error fetching computers:", error)
    return NextResponse.json({ error: "Failed to fetch computers" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { name, status, room_id } = await request.json()

    if (!name || !status || !room_id) {
      return NextResponse.json({ error: "El nombre, estado y sala de la computadora son requeridos" }, { status: 400 })
    }

    // Mapear los estados en español a inglés para la base de datos
    let dbStatus = status
    if (status === "Activo") dbStatus = "Active"
    if (status === "Mantenimiento") dbStatus = "Maintenance"
    if (status === "Desconectado") dbStatus = "Offline"

    // Generate ID in format A01, A02, etc.
    const supabase = createServerSupabaseClient()

    // Get the count of computers to generate the next ID
    const { count, error: countError } = await supabase.from("computers").select("*", { count: "exact", head: true })

    if (countError) {
      return NextResponse.json({ error: countError.message }, { status: 500 })
    }

    const nextNumber = (count || 0) + 1
    const id = `A${nextNumber.toString().padStart(2, "0")}`

    // Insert the new computer
    const { data, error } = await supabase
      .from("computers")
      .insert({ id, name, status: dbStatus, room_id })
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
      programs: [],
    })
  } catch (error) {
    console.error("Error creating computer:", error)
    return NextResponse.json({ error: "Failed to create computer" }, { status: 500 })
  }
}
