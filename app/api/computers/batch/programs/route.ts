import { createServerSupabaseClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { computerIds, name, version } = await request.json()

    if (!computerIds || !computerIds.length || !name || !version) {
      return NextResponse.json({ error: "Computer IDs, program name, and version are required" }, { status: 400 })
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

    // For each computer, check if it already has this program
    const computerProgramsToInsert = []

    for (const computerId of computerIds) {
      const { data: existingComputerProgram, error: cpError } = await supabase
        .from("computer_programs")
        .select("id")
        .eq("computer_id", computerId)
        .eq("program_id", programId)
        .maybeSingle()

      if (cpError) {
        console.error(`Error checking computer ${computerId}:`, cpError)
        continue
      }

      // If computer doesn't have this program, add it to the list
      if (!existingComputerProgram) {
        computerProgramsToInsert.push({
          computer_id: computerId,
          program_id: programId,
        })
      }
    }

    // Insert all computer-program relationships in one go
    if (computerProgramsToInsert.length > 0) {
      const { error: insertCpError } = await supabase.from("computer_programs").insert(computerProgramsToInsert)

      if (insertCpError) {
        return NextResponse.json({ error: insertCpError.message }, { status: 500 })
      }
    }

    return NextResponse.json({
      success: true,
      programId: `p${programId}`,
      name,
      version,
      installedCount: computerProgramsToInsert.length,
    })
  } catch (error) {
    console.error("Error batch installing program:", error)
    return NextResponse.json({ error: "Failed to batch install program" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { computerIds, programName } = await request.json()

    if (!computerIds || !computerIds.length || !programName) {
      return NextResponse.json({ error: "Computer IDs and program name are required" }, { status: 400 })
    }

    const supabase = createServerSupabaseClient()

    // Get the program ID
    const { data: program, error: programError } = await supabase
      .from("programs")
      .select("id")
      .eq("name", programName)
      .maybeSingle()

    if (programError) {
      return NextResponse.json({ error: programError.message }, { status: 500 })
    }

    if (!program) {
      return NextResponse.json({
        success: true,
        uninstalledCount: 0,
        message: "Program not found",
      })
    }

    // Delete all computer-program relationships for these computers and this program
    const { data, error } = await supabase
      .from("computer_programs")
      .delete()
      .eq("program_id", program.id)
      .in("computer_id", computerIds)
      .select("id")

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      uninstalledCount: data?.length || 0,
    })
  } catch (error) {
    console.error("Error batch uninstalling program:", error)
    return NextResponse.json({ error: "Failed to batch uninstall program" }, { status: 500 })
  }
}
