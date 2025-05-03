import supabase from "@/utils/supabase"

export async function getComputersByRoom(roomId: number) {
  // Build query
  let query = supabase.from("computers").select("*, rooms(id, name, description)")

  // Filter by room if provided
  if (roomId) {
    query = query.eq("room_id", roomId)
  }

  // Execute query
  const { data: computers, error: computersError } = await query

  if (computersError) {
    throw new Error(computersError.message)
  }

  // For each computer, get its programs
  const computersWithPrograms = await Promise.all(
    computers.map(async (computer) => {
      const { data: computerPrograms, error: programsError } = await supabase
        .from("computer_programs")
        .select("program_id")
        .eq("computer_id", computer.id)

      if (programsError) {
        throw new Error(programsError.message)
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
          id: program.id,
          name: program.name,
          version: program.version,
        })),
      }
    }),
  )
  return computersWithPrograms
}

export async function createComputer(name: string, status: string, room_id: number, row_number: number, column_number: number) {
  if (!name || !status || !room_id) {
    throw new Error("El nombre, estado y sala de la computadora son requeridos")
  }

  // Insert the new computer
  const { data, error } = await supabase
    .from("computers")
    .insert({ name, status, room_id, row_number, column_number })
    .select("*, rooms(id, name, description)")
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return {
    data,
    success: true,
  }
}

export async function updateComputerStatus(computerId: number, status: string) {
  try {
    if (!status) {
      throw new Error("El estado es requerido")
    }

    // Actualizar el estado de la computadora
    const { data, error } = await supabase
      .from("computers")
      .update({ status })
      .eq("id", computerId)
      .select("*, rooms(id, name, description)")
      .single()

    if (error) {
      throw new Error(error.message)
    }

    return {
      ...data,
      room: data.rooms,
      rooms: undefined,
    }
  } catch (error) {
    console.error("Error actualizando el estado de la computadora:", error)
    throw new Error("Error al actualizar el estado de la computadora")
  }
}

export async function addProgramToComputer(computerId: number, programName: string, programVersion: string) {
  try {
    if (!programName || !programVersion) {
      throw new Error("Program name and version are required")
    }

    // Check if program already exists
    const { data: existingProgram, error: programError } = await supabase
      .from("programs")
      .select("id")
      .eq("name", programName)
      .eq("version", programVersion)
      .maybeSingle()

    let programId: number

    if (programError) {
      throw new Error(programError.message)
    }

    // If program doesn't exist, create it
    if (!existingProgram) {
      const { data: newProgram, error: insertError } = await supabase
        .from("programs")
        .insert({ name: programName, version: programVersion })
        .select("id")
        .single()

      if (insertError) {
        throw new Error(insertError.message)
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
      throw new Error(cpError.message)
    }

    // If computer doesn't have this program, add it
    if (!existingComputerProgram) {
      const { error: insertCpError } = await supabase
        .from("computer_programs")
        .insert({ computer_id: computerId, program_id: programId })

      if (insertCpError) {
        throw new Error(insertCpError.message)
      }
    }

    return {
      id: programId,
      name: programName,
      version: programVersion,
    }
  } catch (error) {
    console.error("Error adding program:", error)
    throw new Error("Failed to add program")
  }
}

export async function removeProgramFromComputer(computerId: number, programId: number) {
  try {
    if (!computerId || !programId) {
      throw new Error("Computer ID and Program ID are required")
    }

    // Delete the computer-program relationship
    const { error } = await supabase
      .from("computer_programs")
      .delete()
      .eq("computer_id", computerId)
      .eq("program_id", programId)

    if (error) {
      throw new Error(error.message)
    }

    return {
      success: true
    }
  } catch (error) {
    console.error("Error removing program:", error)
    throw new Error("Failed to remove program")
  }
}

export async function batchInstallProgram(computerIds: number[], programName: string, programVersion: string) {
  try {
    if (!computerIds || !computerIds.length || !programName || !programVersion) {
      throw new Error("Computer IDs, program name, and version are required")
    }

    // Check if program already exists
    const { data: existingProgram, error: programError } = await supabase
      .from("programs")
      .select("id")
      .eq("name", programName)
      .eq("version", programVersion)
      .maybeSingle()

    let programId: number

    if (programError) {
      throw new Error(programError.message)
    }

    // If program doesn't exist, create it
    if (!existingProgram) {
      const { data: newProgram, error: insertError } = await supabase
        .from("programs")
        .insert({ name: programName, version: programVersion })
        .select("id")
        .single()

      if (insertError) {
        throw new Error(insertError.message)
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
        throw new Error(insertCpError.message)
      }
    }

    return {
      success: true,
      programId,
      name: programName,
      version: programVersion,
      installedCount: computerProgramsToInsert.length,
    }
  } catch (error) {
    console.error("Error batch installing program:", error)
    throw new Error("Failed to batch install program")
  }
}

export async function batchRemoveProgram(computerIds: number[], programId: number) {
  try {
    if (!computerIds || !computerIds.length || !programId) {
      throw new Error("Computer IDs and program ID are required")
    }

    // Get the program ID
    const { data: program, error: programError } = await supabase
      .from("programs")
      .select("id")
      .eq("id", programId)
      .maybeSingle()

    if (programError) {
      throw new Error(programError.message)
    }

    if (!program) {
      throw new Error("Program not found")
    }

    // Delete all computer-program relationships for these computers and this program
    const { data, error } = await supabase
      .from("computer_programs")
      .delete()
      .eq("program_id", program.id)
      .in("computer_id", computerIds)
      .select("id")

    if (error) {
      throw new Error(error.message)
    }

    return {
      success: true,
      uninstalledCount: data?.length || 0,
    }
  } catch (error) {
    console.error("Error batch uninstalling program:", error)
    throw new Error("Failed to batch uninstall program")
  }
}