import { defineEventHandler, getRouterParam, getQuery } from "h3";

// MOCK temporaneo:
const mockImpianti = [
  {
    url: "impianto1",
    nome: "Impianto 1",
    loginuser: "admin",
    percorsoiniziale: "/dashboard",
    scheme: "https",
    scadenzaimpianto: Date.now() + 1000 * 60 * 60 * 24 * 30,
    tipoimpianto: "VPN",
    commessa: "Commessa A",
    cliente: "Cliente X",
    stato: "Attivo",
  },
  {
    url: "impianto2",
    nome: "Impianto 2",
    loginuser: "user",
    percorsoiniziale: "/monitor",
    scheme: "http",
    scadenzaimpianto: Date.now() + 1000 * 60 * 60 * 24 * 60,
    tipoimpianto: "4G",
    commessa: "Commessa B",
    cliente: "Cliente Y",
    stato: "Inattivo",
  },
  {
    nome: "Impianto 3",
    url: "impianto3",
    percorsoiniziale: "/monitor",
    scheme: "http",
    tipoimpianto: "4G",
    commessa: "Commessa C",
    cliente: "Cliente Z",
    stato: "Attivo",
    scadenzaimpianto: Date.now() + 1000 * 60 * 60 * 24 * 90, // +90 giorni
  },
];

export default defineEventHandler((event) => {
  const url = getRouterParam(event, "url");
  const utente = "admin"; // mock user
  const impianto = mockImpianti.find((i) => i.url === url);

  if (!impianto) {
    throw createError({
      statusCode: 404,
      statusMessage: "Impianto non trovato",
    });
  }

  // Se vuoi filtrare anche per utente, puoi aggiungerlo
  return impianto;
});
