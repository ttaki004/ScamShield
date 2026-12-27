import { useContext, useState } from "react";
import type { FormEvent } from "react";
import UserContext from "../contexts/UserContext";
import useToggle from "../hooks/useToggle";
import {
  MAX_PASSWORD_LENGTH,
  MAX_USERNAME_LENGTH,
  MIN_PASSWORD_LENGTH,
  MIN_USERNAME_LENGTH,
} from "../data/options";
import { createAccount, logIn } from "../utils/api";
import styles from "./Form.module.css";

type FormErrors = {
  username?: string;
  password?: string;
  repeated?: string;
};

// One form for logging in and for creating an account.
export default function AccountForm() {
  const { startSession } = useContext(UserContext);
  const [isNew, toggleIsNew] = useToggle(false);
  const [isVisible, toggleIsVisible] = useToggle(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [repeated, setRepeated] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const passwordType = isVisible ? "text" : "password";

  const validate = (): FormErrors => {
    const newErrors: FormErrors = {};
    if (!isNew) {
      // Logging in: the server decides if the values are correct.
      if (username === "") newErrors.username = "Enter your username.";
      if (password === "") newErrors.password = "Enter your password.";
      return newErrors;
    }
    // \w is a letter, a digit or an underscore. + means one or more.
    if (!/^\w+$/.test(username)) {
      newErrors.username = "Use only letters a-z, digits and _.";
    } else if (username.length < MIN_USERNAME_LENGTH) {
      newErrors.username = `Use at least ${MIN_USERNAME_LENGTH} characters.`;
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      newErrors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
    }
    if (repeated !== password) {
      newErrors.repeated = "The two passwords are different.";
    }
    return newErrors;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const newErrors = validate();
    setErrors(newErrors);
    if (newErrors.username || newErrors.password || newErrors.repeated) {
      return;
    }

    setSubmitting(true);
    const result = isNew
      ? await createAccount(username, password)
      : await logIn(username, password);
    setSubmitting(false);
    if (result.status === "error") {
      setServerError(result.message);
      return;
    }
    startSession(result.data);
  };

  const handleSwitch = () => {
    toggleIsNew();
    setErrors({});
    setServerError("");
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <h2>{isNew ? "Create an account" : "Log in"}</h2>

      <label htmlFor="username">Username</label>
      {isNew ? (
        <p className={styles.hint}>
          Not your real name.
        </p>
      ) : null}
      <input
        id="username"
        type="text"
        autoComplete="username"
        maxLength={MAX_USERNAME_LENGTH}
        required
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      {errors.username ? <p className="error">{errors.username}</p> : null}

      <label htmlFor="password">Password</label>
      {isNew ? (
        <p className={styles.hint}>
          At least {MIN_PASSWORD_LENGTH} characters.
        </p>
      ) : null}
      <input
        id="password"
        type={passwordType}
        autoComplete={isNew ? "new-password" : "current-password"}
        maxLength={MAX_PASSWORD_LENGTH}
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      {errors.password ? <p className="error">{errors.password}</p> : null}

      {isNew ? (
        <>
          <label htmlFor="repeated">Repeat the password</label>
          <input
            id="repeated"
            type={passwordType}
            autoComplete="new-password"
            maxLength={MAX_PASSWORD_LENGTH}
            required
            value={repeated}
            onChange={(e) => setRepeated(e.target.value)}
          />
          {errors.repeated ? <p className="error">{errors.repeated}</p> : null}
        </>
      ) : null}

      <label className={styles.choice}>
        <input type="checkbox" checked={isVisible} onChange={toggleIsVisible} />{" "}
        Show password
      </label>

      {serverError ? (
        <p className="error" role="alert">
          {serverError}
        </p>
      ) : null}
      <p>
        <button type="submit" className="button" disabled={submitting}>
          {isNew ? "Create account" : "Log in"}
        </button>
        <button
          type="button"
          className="button secondary"
          onClick={handleSwitch}
        >
          {isNew ? "I already have an account" : "I need an account"}
        </button>
      </p>
    </form>
  );
}
