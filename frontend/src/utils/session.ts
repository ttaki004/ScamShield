// The login token is kept in the browser, so a reload does not log you out.
const TOKEN_KEY = "token";

export function saveToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

// Returns "" when nobody is logged in.
export function getToken(): string {
  return localStorage.getItem(TOKEN_KEY) ?? "";
}
