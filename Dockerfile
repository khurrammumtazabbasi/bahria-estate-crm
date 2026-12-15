# ============================================
# Single Production Container (Backend + Built Frontend)
# ============================================
FROM node:20-alpine
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5000

# Install only backend production dependencies
COPY backend/package*.json ./
RUN npm ci --omit=dev --no-audit --no-fund --maxsockets 2

# Copy compiled backend and built React frontend
COPY backend/dist ./dist
COPY frontend/dist ./public

EXPOSE 5000

CMD ["node", "dist/index.js"]
