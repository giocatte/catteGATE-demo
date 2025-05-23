// server/utils/auth.ts
import { H3Event } from "h3";
import { parse } from "cookie";

export async function getMRUserFromPiniaSession(event: H3Event) {
  const cookie = event.node.req.headers.cookie;
  if (!cookie) return null;

  const parsed = parse(cookie);
  if (!parsed["mrUser"]) return null;

  try {
    return JSON.parse(decodeURIComponent(parsed["mrUser"]));
  } catch (e) {
    return null;
  }
}
