# README – RemoteGATE 2025

## 📑 Indice

1. [Introduzione](#introduzione)
2. [Struttura del progetto](#struttura-del-progetto)
3. [Requisiti di sviluppo](#requisiti-di-sviluppo)
4. [Setup locale](#setup-locale)
5. [Deploy](#deploy)
6. [Note aggiuntive](#note-aggiuntive)
7. [Autore](#autore)

---

## Introduzione

Questo repository raccoglie il progetto **RemoteGATE** (porting 2025 in Nuxt 3).
Oltre al codice sorgente, contiene appunti, materiale storico e risorse tecniche necessarie per sviluppo e manutenzione.

Gli **appunti di modifiche, riunioni e osservazioni** sono disponibili nella cartella [`Appunti/`](./Appunti).
Per riferimenti aggiuntivi, è presente un dump delle mail in `Appunti/ScambioMail`

---

## Struttura del progetto

* `Nuxt/remotegate_nuxt3-2025/` → codice sorgente Nuxt 3.

  * Framework: **Nuxt 3.19.3** (Nitro 2.12.7, Vite 7.1.11, Vue 3.5.22).
* `Nuxt/nuxt3-remotegate-deploy/` → build pronta per il deploy.

  * Contenuto rigenerato dallo script `moveDeploy.bat`.
  * Non modificare manualmente salvo casi speciali (es. `Dockerfile`).
* `oldServices/` → materiale del sistema precedente (by Mattia Coccato).
* `VPN/` → materiali essenziali:

  * Configurazione VPN di assistenza (necessaria per API, mail server e DB).
  * Copia di backup del certificato server `ca.crt` (08/04/2025), richiesto per il setup dei nuovi mobileROUTER.
* `moveDeploy.bat` → script che copia i file di build nella cartella di deploy.

---

## Requisiti di sviluppo

* **Node.js**: v22 (consigliato LTS, es. `v22.14.0`).
* **Editor**: VSCode, Cursor o equivalenti (per linting, navigazione e strumenti integrati).
* **Documentazioni utili**:

  * [Nuxt 3](https://nuxt.com/docs/3.x/getting-started/introduction)
  * [Vue 3](https://vuejs.org/guide/introduction.html)
  * [TailwindCSS v4](https://tailwindcss.com/docs/)

Repository GitHub: [remotegate\_nuxt3-2025](https://github.com/catte-criotherm/remotegate_nuxt3-2025)
(accesso: solo [Matteo Ferraresso](https://github.com/MatteoFerraresso)).

---

## Setup locale

1. Clonare il repository (consigliato, invece di copiare manualmente i file).
2. Installare le dipendenze:

   ```bash
   > npm install
   ```
3. Avviare l’ambiente di sviluppo:

   ```bash
   > npm run dev
   ```

---

## Deploy

1. Configurare lo script `moveDeploy.bat` modificando i path:

   ```bat
   set "SOURCE=%USERPROFILE%\Documents\RemoteGATE\Nuxt\remotegate_nuxt3-2025"
   set "DEST=%USERPROFILE%\Documents\RemoteGATE\Nuxt\nuxt3-remotegate-deploy\app"
   ```
2. Eseguire lo script (i file saranno copiati/sovrascritti nella cartella di deploy).
3. Copiare la cartella di deploy sul server:

   ```powershell
   > scp -r .\Documents\RemoteGATE\Nuxt\nuxt3-remotegate-deploy\ -P <PORT> root@<SERVER_IP>:/var/opt
   ```

   *(Nota: nel documento originale IP e porta erano 128.140.103.119:7128 – valutare se usare un utente dedicato al posto di `root`)*
4. Collegarsi in SSH al server:

   ```bash
   > ssh root@<SERVER_IP> -p <PORT>
   > cd /opt/remotegate_2014/
   > docker compose build && docker compose up -d
   ```
5. Fine ✅

---

## Note aggiuntive

* La cartella [`Appunti/`](./Appunti) contiene log di progetto, riunioni e materiale di riferimento.
* La cartella [`VPN/`](./VPN) contiene file sensibili (VPN e certificato server).
  👉 **Non condividere all’esterno**.
* `oldServices/` conserva il materiale legacy (utile solo come storico).

---

## Autore

Documento redatto da **Giosuè Cattelan** – Agosto 2025

