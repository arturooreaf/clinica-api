import type { CookieOptions } from "express";
import { IS_PRODUCTION } from "../../common/config/env";

export const REFRESH_COOKIE_NAME = "refreshToken";

export const REFRESH_TOKEN_TTL_DAYS = 7;

// httpOnly: no JavaScript can read it, not even a malicious script.
// path /auth: the browser only sends it to the auth routes, not to every call.
// In production the front and the API live on different sites, so the cookie
// needs SameSite=None, which browsers only accept together with Secure.
export const refreshCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: IS_PRODUCTION,
  sameSite: IS_PRODUCTION ? "none" : "lax",
  path: "/auth",
  maxAge: REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000,
};
