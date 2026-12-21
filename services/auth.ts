import api from "@/lib/api";
import { storage } from "@/lib/storage"
import { disableReminder } from "@/lib/reminders"
import { setAppLock } from "@/lib/app-lock"

// Types
export interface User {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export async function login(email: string, password: string): Promise<User> {
  const res = await api.post<AuthResponse>("/auth/login", { email, password });

  const { token, user } = res.data;

  await storage.setItem("token", token);
  await storage.setItem("user", JSON.stringify(user));

  return user;
}

export async function register(
  name: string,
  email: string,
  password: string
): Promise<User> {
  const res = await api.post<AuthResponse>("/auth/register", {
    name,
    email,
    password,
  });

  const { token, user } = res.data;

  // Store token and user after successful registration
  await storage.setItem("token", token);
  await storage.setItem("user", JSON.stringify(user));

  return user;
}

export async function getProfile(): Promise<User> {
  const res = await api.get<User>("/auth/profile");
  return res.data;
}

export async function logout(): Promise<void> {
  // Revoke the token on the server; clear local session even if this fails
  try {
    await api.post("/auth/logout");
  } catch {}

  await clearSession();
}

/** Signs this device out: the session, plus the reminder and app lock, which belong to the person signing out. */
async function clearSession(): Promise<void> {
  await storage.deleteItem("token");
  await storage.deleteItem("user");
  await Promise.allSettled([disableReminder(), setAppLock(false)]);
}

/** Permanently deletes the account and every reflection, then clears the local session. */
export async function deleteAccount(password: string): Promise<void> {
  await api.delete("/user/me", { data: { password } });
  await clearSession();
}

export async function getStoredUser(): Promise<User | null> {
  const userJson = await storage.getItem("user");
  return userJson ? JSON.parse(userJson) : null;
}

export async function isAuthenticated(): Promise<boolean> {
  const token = await storage.getItem("token");
  return !!token;
}
