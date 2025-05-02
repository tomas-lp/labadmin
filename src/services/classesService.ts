import supabase from "@/utils/supabase";
import { format } from "date-fns";

export async function getClassesByDate(date: string) {
  try {
    if (!date) {
      throw new Error("Se requiere una fecha");
    }

    const { data: classes, error } = await supabase
      .from("classes")
      .select("*, rooms(id, name)")
      .eq("class_date", date)
      .order("start_time");

    if (error) {
      throw error;
    }

    // Transformar los datos para incluir el nombre de la sala
    const formattedClasses = classes.map((cls) => ({
      ...cls,
      room_name: cls.rooms?.name,
      rooms: undefined,
    }));

    return formattedClasses;
  } catch (error) {
    console.error("Error al obtener las clases:", error);
    throw error;
  }
}

export async function addClass(
  subject_name: string,
  room_id: number,
  class_date: Date,
  start_time: string,
  end_time: string,
  teacher_name: string,
  student_count: number
) {
  try {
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
      throw new Error("Todos los campos son requeridos");
    }

    // Verificar si la sala existe
    const { data: room, error: roomError } = await supabase
      .from("rooms")
      .select("id, name")
      .eq("id", room_id)
      .single();

    if (roomError || !room) {
      throw new Error("La sala seleccionada no existe");
    }

    const classDate = format(class_date, "yyyy-MM-dd")

    // Verificar si hay conflictos de horario en la misma sala
    const { data: conflicts, error: conflictError } = await supabase
      .from("classes")
      .select("id")
      .eq("room_id", room_id)
      .eq("class_date", classDate)
      .filter("start_time", "lt", end_time)
      .filter("end_time", "gt", start_time);

    if (conflictError) {
      throw new Error(conflictError.message);
    }

    if (conflicts && conflicts.length > 0) {
      throw new Error(
        "Existe un conflicto de horario en esta sala. Por favor, seleccione otro horario u otra sala."
      );
    }

    // Insertar la nueva clase
    const { data, error } = await supabase
      .from("classes")
      .insert({
        subject_name,
        room_id,
        class_date: classDate,
        start_time,
        end_time,
        teacher_name,
        student_count,
      })
      .select("*")
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return {
      ...data,
      room_name: room.name,
    };
  } catch (error) {
    console.error("Error al crear la clase:", error);
    throw error;
  }
}

export async function deleteClass(classId: number) {
  try {
    const { error } = await supabase.from("classes").delete().eq("id", classId);

    if (error) {
      throw error;
    }

    return true;
  } catch (error) {
    console.error("Error al eliminar la clase:", error);
    throw error;
  }
}
