# Dockerfile
FROM node:18-alpine

WORKDIR /app

# Copia pacchetti e installa
COPY app/package*.json ./
RUN npm install

# Copia tutto il progetto
COPY app .

# Costruzione del progetto
RUN npm run build

# Esponi la porta (sarà usata da Traefik)
EXPOSE 3000

# Avvia l'app SSR
CMD ["node", ".output/server/index.mjs"]
