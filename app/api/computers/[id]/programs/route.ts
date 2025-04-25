import { createServerSupabaseClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const computerId = params.id
    const { name, version } = await request.json()

    if (!name || !version) {
      return NextResponse.json({ error: "Program name and version are required" }, { status: 400 })
    }

    const supabase = createServerSupabaseClient()

    // Check if program already exists
    const { data: existingProgram, error: programError } = await supabase
      .from("programs")
      .select("id")
      .eq("name", name)
      .eq("version", version)
      .maybeSingle()

    let programId: number

    if (programError) {
      return NextResponse.json({ error: programError.message }, { status: 500 })
    }

    // If program doesn't exist, create it
    if (!existingProgram) {
      const { data: newProgram, error: insertError } = await supabase
        .from("programs")
        .insert({ name, version })
        .select("id")
        .single()

      if (insertError) {
        return NextResponse.json({ error: insertError.message }, { status: 500 })
      }

      programId = newProgram.id
    } else {
      programId = existingProgram.id
    }

    // Check if computer already has this program
    const { data: existingComputerProgram, error: cpError } = await supabase
      .from("computer_programs")
      .select("id")
      .eq("computer_id", computerId)
      .eq("program_id", programId)
      .maybeSingle()

    if (cpError) {
      return NextResponse.json({ error: cpError.message }, { status: 500 })
    }

    // If computer doesn't have this program, add it
    if (!existingComputerProgram) {
      const { error: insertCpError } = await supabase
        .from("computer_programs")
        .insert({ computer_id: computerId, program_id: programId })

      if (insertCpError) {
        return NextResponse.json({ error: insertCpError.message }, { status: 500 })
      }
    }

    return NextResponse.json({
      id: `p${programId}`,
      name,
      version,
    })
  } catch (error) {
    console.error("Error adding program:", error)
    return NextResponse.json({ error: "Failed to add program" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const computerId = params.id
    const url = new URL(request.url)
    const programId = url.searchParams.get("programId")?.replace("p", "")

    if (!programId) {
      return NextResponse.json({ error: "Program ID is required" }, { status: 400 })
    }

    const supabase = createServerSupabaseClient()

    // Delete the computer-program relationship
    const { error } = await supabase
      .from("computer_programs")
      .delete()
      .eq("computer_id", computerId)
      .eq("program_id", programId)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error removing program:", error)
    return NextResponse.json({ error: "Failed to remove program" }, { status: 500 })
  }
}
