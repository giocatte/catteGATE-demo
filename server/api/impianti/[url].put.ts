// server/api/impianti/[url].put.ts
export default defineEventHandler(async (event) => {
  const url = event.context.params?.url;
  const body = await readBody(event);

  console.log("Richiesta modifica impianto:", url, body);

  return { success: true, message: "Mock: modifiche salvate" };
});
