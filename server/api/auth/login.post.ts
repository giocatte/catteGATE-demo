export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  const { username, password } = body;

  // MOCK: da sostituire con db reale o controllo via ORM
  if (username === "admin" && password === "admin") {
    return {
      success: true,
      username: "admin",
      categoria: "Admin",
    };
  } else if (
    username === "mondosfera" &&
    (password === "4321_Magisfera!" ||
      password ===
        "$2a$06$LyqucB.qkUreYejRx1pfBOr43FFFL1OBxr/zW6FcPuetGt0qR0mDG")
  ) {
    return {
      success: true,
      username: "mondosfera",
      categoria: "SuperAmministratore",
    };
  }

  return {
    success: false,
    message: "Credenziali non valide",
  };
});
