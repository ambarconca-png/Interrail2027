# Interrail 2027 – App + kleiner Sync-Server in einem Image
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3000 PUBLIC_DIR=/app/public

COPY server/package.json server/package-lock.json ./server/
RUN cd server && npm ci --omit=dev --no-audit --no-fund

COPY server/server.mjs ./server/
COPY index.html style.css app.js sw.js manifest.webmanifest ./public/
COPY icons ./public/icons
COPY vendor ./public/vendor

USER node
EXPOSE 3000
CMD ["node", "server/server.mjs"]
