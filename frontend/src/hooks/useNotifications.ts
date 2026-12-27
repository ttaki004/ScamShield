import { useEffect, useState } from "react";
import type { Notification } from "../types";
import { getNotifications, markNotificationsRead } from "../utils/api";

const TEN_SECONDS = 10 * 1000;

// Asks the server for notifications after the login, and then every 10 seconds.
export default function useNotifications(username: string | null) {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    if (username === null) return;
    let isActive = true;

    const load = async () => {
      const result = await getNotifications();
      if (isActive && result.status === "success") {
        setNotifications(result.data);
      }
    };
    load();
    const intervalId = setInterval(load, TEN_SECONDS);

    // After a logout: stop asking and forget the old notifications.
    return () => {
      isActive = false;
      clearInterval(intervalId);
      setNotifications([]);
    };
  }, [username]);

  const markAllRead = async () => {
    const result = await markNotificationsRead();
    if (result.status === "success") {
      setNotifications(result.data);
    }
  };

  return { notifications, markAllRead };
}
