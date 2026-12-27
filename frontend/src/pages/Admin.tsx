import { useContext, useState } from "react";
import { Link } from "react-router";
import type { ManagedUser } from "../types";
import UserContext from "../contexts/UserContext";
import useFetch from "../hooks/useFetch";
import usePageTitle from "../hooks/usePageTitle";
import { deleteUser } from "../utils/api";
import StatusMessage from "../components/StatusMessage";
import UserRow from "../components/UserRow";
import NotFound from "./NotFound";

function UserList() {
  const { username } = useContext(UserContext);
  const {
    data: users,
    setData: setUsers,
    error,
  } = useFetch<ManagedUser[]>("/api/admin/users");
  const [deleteError, setDeleteError] = useState("");

  if (!users) return <StatusMessage error={error} />;

  const handleChange = (changed: ManagedUser) => {
    setUsers(users.map((user) => (user.id === changed.id ? changed : user)));
  };

  const handleDelete = async (user: ManagedUser) => {
    if (!confirm(`Delete ${user.username} and all their reports?`)) return;
    const result = await deleteUser(user.id);
    if (result.status === "error") {
      setDeleteError(result.message);
      return;
    }
    setDeleteError("");
    setUsers(users.filter((item) => item.id !== user.id));
  };

  return (
    <>
      <h2>Users ({users.length})</h2>
      {deleteError ? (
        <p className="error" role="alert">
          {deleteError}
        </p>
      ) : null}
      {users.map((user) => (
        <UserRow
          key={user.id}
          user={user}
          isMe={user.username === username}
          onChange={handleChange}
          onDelete={handleDelete}
        />
      ))}
    </>
  );
}

// Everyone else sees "page does not exist". The server checks the role too.
export default function Admin() {
  usePageTitle("Admin");
  const { isAdmin, isChecking } = useContext(UserContext);

  if (isChecking) return <p>Loading...</p>;
  if (!isAdmin) return <NotFound />;

  return (
    <>
      <h1>Admin</h1>
      <p>You can edit or delete every report on the Reports page.</p>
      <Link to="/reports" className="button">
        Manage reports
      </Link>
      <UserList />
    </>
  );
}
