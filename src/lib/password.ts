/**
 * Password hashing.
 *
 * Kept out of `lib/auth.ts` on purpose: the middleware runs on the Edge runtime
 * and imports the session helpers from there. bcrypt needs Node's `crypto` and
 * `setImmediate`, so bundling it into the Edge entry point would both warn at
 * build time and inflate the middleware for no reason. Password verification
 * only ever happens in Node route handlers.
 */
import bcrypt from "bcryptjs";
import { config } from "./config";

export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, config.bcryptRounds);
}

export function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}
