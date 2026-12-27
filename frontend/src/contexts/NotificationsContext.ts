import { createContext } from "react";
import type { Notification } from "../types";

type NotificationsContextValue = {
  notifications: Notification[];
  markAllRead: () => void;
};

const NotificationsContext = createContext<NotificationsContextValue>({
  notifications: [],
  markAllRead: () => {},
});

export default NotificationsContext;
