import { useContext } from "react";
import type { ReactNode } from "react";
import UserContext from "../contexts/UserContext";
import AccountForm from "./AccountForm";

type LoginRequiredProps = {
  reason: string;
  children: ReactNode;
};

// Shows its children to a logged-in user and the login form to everyone else.
// This is only for convenience: the server checks every request again.
export default function LoginRequired({
  reason,
  children,
}: LoginRequiredProps) {
  const { username, isChecking } = useContext(UserContext);

  if (isChecking) return <p>Loading...</p>;
  if (username === null) {
    return (
      <>
        <p>{reason}</p>
        <AccountForm />
      </>
    );
  }
  return <>{children}</>;
}
