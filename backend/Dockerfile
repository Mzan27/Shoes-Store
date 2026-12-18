FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY src ./src

# Hosting platforms (Railway, Render, Fly.io) inject PORT dynamically
ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=8000
EXPOSE 8000

CMD ["node", "src/server.js"]
