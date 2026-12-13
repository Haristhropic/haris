// Shared admin password auth: the session cookie holds a hash of the env
// password, so the password itself is never stored client-side. This is a
// single-shared-password gate for one admin — not multi-user auth.
import crypto from "crypto";

export const ADMIN_COOKIE = "rahmad_admin";

export function adminToken() {
  const pw = process.env.ADMIN_PASSWORD || "admin123";
  return crypto.createHash("sha256").update(`rahmad-admin:${pw}`).digest("hex");
}

export function passwordMatches(candidate) {
  return typeof candidate === "string" && candidate === (process.env.ADMIN_PASSWORD || "admin123");
}
