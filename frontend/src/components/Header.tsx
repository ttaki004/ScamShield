import { useContext } from "react";
import { Link } from "react-router";
import NotificationsContext from "../contexts/NotificationsContext";
import SettingsContext from "../contexts/SettingsContext";
import UserContext from "../contexts/UserContext";
import styles from "./Header.module.css";

const links = [
  { to: "/check", label: "Check" },
  { to: "/scams", label: "Scams" },
  { to: "/reports", label: "Reports" },
  { to: "/quiz", label: "Quiz" },
  { to: "/help", label: "Help" },
];

export default function Header() {
  const { theme, toggleTheme } = useContext(SettingsContext);
  const { username, isAdmin } = useContext(UserContext);
  const { notifications } = useContext(NotificationsContext);
  const unread = notifications.filter((item) => !item.isRead).length;

  return (
    <header className={styles.header}>
      <div className="container">
        <Link to="/" className={styles.logo}>
          ScamShield
        </Link>
        <nav className={styles.nav}>
          {links.map((link) => (
            <Link key={link.to} to={link.to}>
              {link.label}
            </Link>
          ))}
          {username ? (
            <Link to="/notifications">
              Notifications
              {unread > 0 ? (
                <span className={styles.count}>{unread}</span>
              ) : null}
            </Link>
          ) : null}
          {isAdmin ? <Link to="/admin">Admin</Link> : null}
          <Link to="/account" className={styles.account}>
            {username ?? "Log in"}
          </Link>
          <button type="button" onClick={toggleTheme}>
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </button>
        </nav>
      </div>
    </header>
  );
}
