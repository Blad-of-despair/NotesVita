import jwt from "jsonwebtoken";
import { isObjectId } from "./validation.js";

export class AuthError extends Error {
  constructor(message = "Unauthorized") {
    super(message);
    this.name = "AuthError";
    this.status = 401;
  }
}

const COOKIE_NAME = "notes_session";
const SESSION_SECONDS = 7 * 24 * 60 * 60;

export function getSessionToken(request) {
  return request.cookies?.get?.(COOKIE_NAME)?.value ?? request.cookies?.[COOKIE_NAME] ?? parseCookieHeader(request.headers.get("cookie"), COOKIE_NAME);
}

function parseCookieHeader(header, name) {
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const separator = part.indexOf("=");
    if (separator < 0 || part.slice(0, separator).trim() !== name) continue;
    return decodeURIComponent(part.slice(separator + 1).trim());
  }
  return undefined;
}

export function verifySessionToken(token, secret = process.env.JWT_SECRET) {
  if (!token || !secret) throw new AuthError("Invalid session");
  let payload;
  try {
    payload = jwt.verify(token, secret, { algorithms: ["HS256"] });
  } catch {
    throw new AuthError("Invalid session");
  }
  if (!payload || typeof payload !== "object" || !isObjectId(payload.id) || !Number.isInteger(payload.tokenVersion) || payload.tokenVersion < 0) {
    throw new AuthError("Invalid session");
  }
  return { id: payload.id, tokenVersion: payload.tokenVersion };
}

export function createSessionCookie(token) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${SESSION_SECONDS}; HttpOnly; SameSite=Lax${secure}`;
}

export function clearSessionCookie() {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax${secure}`;
}
