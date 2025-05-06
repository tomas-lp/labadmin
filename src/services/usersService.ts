import { User } from "@/types/user";
import supabase from "@/utils/supabase";

export async function getUserData(uuid: string): Promise<User> {
  try {
    const { data: user, error } = await supabase.from("users").select("*").eq("id", uuid).single();

    if (error) {
      throw error;
    }

    return user;
  } catch (error) {
    throw new Error (`Error al obtener los datos del usuario: ${error}`);
  }
}