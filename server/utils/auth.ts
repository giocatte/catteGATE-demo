// server/utils/auth.ts
import { H3Event } from "h3";
import { parse } from "cookie";

export async function getUserFromPiniaSession(event: H3Event) {
  const cookie = event.node.req.headers.cookie;
  console.log("cookie:", cookie)
  if (!cookie) {
    return null;
  }

  const parsed = parse(cookie);
  console.log("parsed:", parsed)
  if (!parsed["user"]) return null;

  try {
    console.log(JSON.parse(decodeURIComponent(parsed["user"])))
    return JSON.parse(decodeURIComponent(parsed["user"]));
  } catch (e) {
    return null;
  }
}
