import { useState } from "react";
import type { FormEvent } from "react";
import type { ManagedUser } from "../types";
import useToggle from "../hooks/useToggle";
import { MAX_PASSWORD_LENGTH, MAX_USERNAME_LENGTH } from "../data/options";
import { updateUser } from "../utils/api";
import styles from "./UserRow.module.css";

type UserRowProps = {
  user: ManagedUser;
  isMe: boolean;
  onChange: (user: ManagedUser) => void;
  onDelete: (user: ManagedUser) => void;
};

// One user on the admin page. "Edit" opens a small form below the name.
export default function UserRow({
  user,
  isMe,
  onChange,
  onDelete,
}: UserRowProps) {
  const [isEditing, toggleIsEditing] = useToggle(false);
  const [username, setUsername] = useState(user.username);
  const [isBlocked, setIsBlocked] = useState(user.isBlocked);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const result = await updateUser(user.id, { username, isBlocked, password });
    if (result.status === "error") {
      setError(result.message);
      return;
    }
    setError("");
    setPassword("");
    toggleIsEditing();
    onChange(result.data);
  };

  return (
    <article className={styles.row}>
      <h3>
        {user.username}
        {user.isAdmin ? <span className="label">Admin</span> : null}
        {user.isBlocked ? <span className="label">Blocked</span> : null}
      </h3>
      {isMe ? (
        <p>This is you.</p>
      ) : (
        <>
          <button
            type="button"
            className="button secondary"
            onClick={toggleIsEditing}
          >
            {isEditing ? "Cancel" : "Edit"}
          </button>
          <button
            type="button"
            className="button danger"
            onClick={() => onDelete(user)}
          >
            Delete
          </button>
        </>
      )}

      {isEditing ? (
        <form onSubmit={handleSubmit}>
          <label htmlFor={`name-${user.id}`}>Username</label>
          <input
            id={`name-${user.id}`}
            type="text"
            maxLength={MAX_USERNAME_LENGTH}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <label htmlFor={`password-${user.id}`}>
            New password (empty: no change)
          </label>
          <input
            id={`password-${user.id}`}
            type="password"
            autoComplete="new-password"
            maxLength={MAX_PASSWORD_LENGTH}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <label>
            <input
              type="checkbox"
              checked={isBlocked}
              onChange={(e) => setIsBlocked(e.target.checked)}
            />{" "}
            Blocked, cannot log in
          </label>
          {error ? (
            <p className="error" role="alert">
              {error}
            </p>
          ) : null}
          <button type="submit" className="button">
            Save
          </button>
        </form>
      ) : null}
    </article>
  );
}
