# STEP 1 - BUILD
# FROM node:22 as builder
FROM node:24 as builder
WORKDIR /app

COPY app/ .

#RUN npm ci    # o npm install se per maggior flessibilità
RUN npm install
RUN npm run build

# STEP 2 - RUNTIME
# FROM node:22-slim
FROM node:24-slim
WORKDIR /app

COPY --from=builder /app/.output ./

EXPOSE 3000
CMD ["node", "server/index.mjs"]