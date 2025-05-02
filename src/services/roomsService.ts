import supabase from "@/utils/supabase";

export async function getRooms() {
  try {
    const { data: rooms, error } = await supabase.from("rooms").select("*").order("name")

    if (error) {
      throw error;
    }

    return rooms;
  } catch (error) {
    console.error("Error fetching rooms:", error)
    throw error;
  }
}