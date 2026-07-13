export type Role = "officer" | "leadership";

export function getSession(): { role: Role; name: string } | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("sentinel_session");
  return raw ? JSON.parse(raw) : null;
}

export function setSession(s: { role: Role; name: string }) {
  localStorage.setItem("sentinel_session", JSON.stringify(s));
}

export function clearSession() {
  localStorage.removeItem("sentinel_session");
}
