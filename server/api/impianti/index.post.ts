export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  // Validazione di base
  if (!body.nome || !body.url || !body.tipoimpianto) {
    return sendError(
      event,
      createError({ statusCode: 400, message: "Campi obbligatori mancanti" })
    );
  }

  // MOCK: stampa a console e finge il salvataggio
  console.log("Nuovo impianto ricevuto:", body);

  // Puoi restituire un impianto completo o conferma
  return { success: true, messaggio: "Impianto salvato (mock)" };
});
