import { useContext } from "react";
import NotificationsContext from "../contexts/NotificationsContext";
import usePageTitle from "../hooks/usePageTitle";
import LoginRequired from "../components/LoginRequired";
import styles from "./Notifications.module.css";

export default function Notifications() {
  usePageTitle("Notifications");
  const { notifications, markAllRead } = useContext(NotificationsContext);
  const hasUnread = notifications.filter((item) => !item.isRead).length > 0;

  return (
    <>
      <h1>Notifications</h1>
      <LoginRequired reason="Log in first.">
        {notifications.length === 0 ? (
          <p>Nothing new. We tell you when someone receives the same scam.</p>
        ) : (
          <ul className={styles.list}>
            {notifications.map((item) => (
              <li key={item.id} className={item.isRead ? "" : styles.unread}>
                {item.text}
              </li>
            ))}
          </ul>
        )}
        {hasUnread ? (
          <button type="button" className="button" onClick={markAllRead}>
            Mark all as read
          </button>
        ) : null}
      </LoginRequired>
    </>
  );
}
