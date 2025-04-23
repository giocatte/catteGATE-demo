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
  else if(username === "mondosfera" && password === "4321_Magisfera!") {
    return {
      success: true,
      username: "mondosfera",
      categoria: "Admin",
    };
  }

  return {
    success: false,
    message: "Credenziali non valide",
  };
});
