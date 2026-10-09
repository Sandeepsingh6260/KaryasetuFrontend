import { useCallback, useEffect, useState } from "react";
import { AUTH_EVENT, getStoredUser, getToken, logout, type AuthUser } from "@/lib/api-client";

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const sync = () => {
      setUser(getToken() ? getStoredUser() : null);
      setLoading(false);
    };
    sync();
    window.addEventListener(AUTH_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(AUTH_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const signOut = useCallback(() => logout(), []);

  return { user, loading, signOut };
}
