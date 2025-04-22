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
  }

  return {
    success: false,
    message: "Credenziali non valide",
  };
});
