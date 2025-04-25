import { createServerSupabaseClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function DELETE(_request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const classId = params.id

    const supabase = createServerSupabaseClient()

    const { error } = await supabase.from("classes").delete().eq("id", classId)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error al eliminar la clase:", error)
    return NextResponse.json({ error: "Error al eliminar la clase" }, { status: 500 })
  }
}
