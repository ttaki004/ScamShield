import type {
  ManagedUser,
  Notification,
  Report,
  ReportInput,
  Result,
  Session,
  User,
  UserUpdate,
} from "../types";
import { getToken } from "./session";

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

// All requests go through this function, so errors are handled in one place.
export async function request<T>(
  url: string,
  method: Method = "GET",
  body?: unknown
): Promise<Result<T>> {
  try {
    const res = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) {
      return {
        status: "error",
        code: res.status,
        message: data.error ?? `HTTP ${res.status}`,
      };
    }
    return { status: "success", data };
  } catch {
    // The server is off, or it did not answer with JSON.
    return {
      status: "error",
      code: 0,
      message: "The server is not answering. Check that the backend is running.",
    };
  }
}

// ---------- Accounts ----------

export function createAccount(username: string, password: string) {
  return request<Session>("/api/users", "POST", { username, password });
}

export function logIn(username: string, password: string) {
  return request<Session>("/api/sessions", "POST", { username, password });
}

export function logOut() {
  return request<{ username: string }>("/api/sessions", "DELETE");
}

export function getCurrentUser() {
  return request<User>("/api/users/me");
}

// ---------- Notifications ----------

export function getNotifications() {
  return request<Notification[]>("/api/notifications");
}

export function markNotificationsRead() {
  return request<Notification[]>("/api/notifications", "PATCH");
}

// ---------- Admin ----------

export function updateUser(id: number, update: UserUpdate) {
  return request<ManagedUser>(`/api/admin/users/${id}`, "PUT", update);
}

export function deleteUser(id: number) {
  return request<{ id: number }>(`/api/admin/users/${id}`, "DELETE");
}

// ---------- Reports ----------

export function createReport(input: ReportInput) {
  return request<Report>("/api/reports", "POST", input);
}

export function updateReport(id: number, input: ReportInput) {
  return request<Report>(`/api/reports/${id}`, "PUT", input);
}

export function deleteReport(id: number) {
  return request<{ id: number }>(`/api/reports/${id}`, "DELETE");
}

export function markReceived(id: number) {
  return request<Report>(`/api/reports/${id}/received`, "PATCH");
}
