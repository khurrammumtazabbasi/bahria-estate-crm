FROM node:20-alpine
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5000

COPY package*.json ./
RUN npm ci --omit=dev --no-audit --no-fund --maxsockets 2

COPY dist ./dist

EXPOSE 5000

CMD ["node", "dist/index.js"]
