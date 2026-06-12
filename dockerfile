# Build stage
FROM node:23.9.0-alpine AS builder
WORKDIR /app

# Copy everything into the container
COPY . .

# Install dependencies and build the app
RUN npm install
RUN npm run build

# Production stage
FROM node:23.9.0-alpine
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Copy everything again from the builder
COPY --from=builder /app /app

# Install only production dependencies
RUN npm ci --only=production

# Optional: run as non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nextjs -u 1001 && \
    chown -R nextjs:nodejs /app
USER nextjs

EXPOSE 3000
CMD ["npm", "start"]