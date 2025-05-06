import { useAuthStore } from "@/store/authStore";

export const useAuth = () => {
  const { user, session, login, logout } = useAuthStore();
  return { user, session, login, logout };
};