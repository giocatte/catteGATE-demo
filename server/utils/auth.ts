// server/utils/auth.ts
import { H3Event } from "h3";
import { parse } from "cookie";

export async function getUserFromPiniaSession(event: H3Event) {
  const cookie = event.node.req.headers.cookie;
  if (!cookie) return null;

  const parsed = parse(cookie);
  if (!parsed["user"]) return null;

  try {
    return JSON.parse(decodeURIComponent(parsed["user"]));
  } catch (e) {
    return null;
  }
}
