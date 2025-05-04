import { useAuthStore } from "@/store/authStore";

export const useAuth = () => {
  const { session, login, logout } = useAuthStore();
  return { session, login, logout };
};