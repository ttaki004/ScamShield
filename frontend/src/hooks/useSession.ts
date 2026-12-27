import { useEffect, useState } from "react";
import type { Session, User } from "../types";
import { getCurrentUser } from "../utils/api";
import { getToken, saveToken } from "../utils/session";

// Keeps track of who is logged in. App shares the result with UserContext.
export default function useSession() {
  const [user, setUser] = useState<User | null>(null);
  const [isChecking, setIsChecking] = useState(getToken() !== "");

  // The page was opened with a saved token: ask the server whose it is.
  useEffect(() => {
    if (getToken() === "") return;

    const check = async () => {
      const result = await getCurrentUser();
      if (result.status === "success") {
        setUser(result.data);
      } else if (result.code === 401) {
        saveToken(""); // the login has expired
      }
      setIsChecking(false);
    };
    check();
  }, []);

  const startSession = (session: Session) => {
    saveToken(session.token);
    setUser(session);
  };

  const endSession = () => {
    saveToken("");
    setUser(null);
  };

  return {
    username: user?.username ?? null,
    isAdmin: user?.isAdmin ?? false,
    isChecking,
    startSession,
    endSession,
  };
}
