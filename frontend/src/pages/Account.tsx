import { useContext, useState } from "react";
import { Link } from "react-router";
import UserContext from "../contexts/UserContext";
import usePageTitle from "../hooks/usePageTitle";
import { logOut } from "../utils/api";
import LoginRequired from "../components/LoginRequired";

export default function Account() {
  usePageTitle("Account");
  const { username, endSession } = useContext(UserContext);
  const [error, setError] = useState("");

  const handleLogOut = async () => {
    const result = await logOut();
    // 401: the login had already expired, so the person is logged out anyway.
    if (result.status === "error" && result.code !== 401) {
      setError(result.message);
      return;
    }
    endSession();
  };

  return (
    <>
      <h1>{username ? `Welcome, ${username}` : "Account"}</h1>
      <LoginRequired reason="You need an account to send reports.">
        <Link to="/report" className="button">
          Report a scam
        </Link>
        <Link to="/reports" className="button secondary">
          Read reports
        </Link>
        <button type="button" className="button danger" onClick={handleLogOut}>
          Log out
        </button>
        {error ? (
          <p className="error" role="alert">
            {error}
          </p>
        ) : null}
      </LoginRequired>
    </>
  );
}
