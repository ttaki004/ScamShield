import { createContext } from "react";
import type { Session } from "../types";

type UserContextValue = {
  username: string | null; // null means that nobody is logged in
  isAdmin: boolean;
  isChecking: boolean; // true while the server checks a saved login
  startSession: (session: Session) => void;
  endSession: () => void;
};

const UserContext = createContext<UserContextValue>({
  username: null,
  isAdmin: false,
  isChecking: false,
  startSession: () => {},
  endSession: () => {},
});

export default UserContext;
