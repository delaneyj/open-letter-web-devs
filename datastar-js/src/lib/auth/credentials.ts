import { findUserByUsername, insertUser } from "@/db/queries";
import type { AuthUser } from "./types";

const PASSWORD_MIN = 8;
const PASSWORD_MAX = 100;

export async function hashPassword(password: string): Promise<string> {
  return Bun.password.hash(password, { algorithm: "bcrypt", cost: 10 });
}

export function validateUsername(
  username: string,
): { ok: true; username: string } | { ok: false; error: string } {
  const trimmed = username.trim();
  if (!/^[a-zA-Z0-9._-]{2,50}$/.test(trimmed)) {
    return {
      ok: false,
      error: "Username must be 2–50 characters (letters, numbers, ., _, -).",
    };
  }
  return { ok: true, username: trimmed };
}

export function validatePassword(password: string): { ok: true } | { ok: false; error: string } {
  if (password.length < PASSWORD_MIN || password.length > PASSWORD_MAX) {
    return {
      ok: false,
      error: `Password must be ${PASSWORD_MIN}–${PASSWORD_MAX} characters.`,
    };
  }
  return { ok: true };
}

export async function registerUser(
  username: string,
  password: string,
): Promise<{ ok: true; user: AuthUser } | { ok: false; error: string }> {
  const name = validateUsername(username);
  if (!name.ok) return name;
  const pw = validatePassword(password);
  if (!pw.ok) return pw;
  if (findUserByUsername(name.username)) {
    return { ok: false, error: "Username already taken." };
  }

  return { ok: true, user: insertUser(name.username, await hashPassword(password)) };
}

export async function authenticateUser(
  username: string,
  password: string,
): Promise<{ ok: true; user: AuthUser } | { ok: false; error: string }> {
  const user = findUserByUsername(username.trim());
  if (!user || user.is_guest) {
    return { ok: false, error: "Invalid username or password." };
  }
  if (!(await Bun.password.verify(password, user.password_hash))) {
    return { ok: false, error: "Invalid username or password." };
  }
  return { ok: true, user };
}

export function isRegisteredUser(user: AuthUser | null | undefined): user is AuthUser {
  return !!user && !user.is_guest;
}
