# Stage 1: Install all dependencies (prod + dev) for building
FROM node:20-alpine AS deps

# Enable Corepack for pnpm
RUN corepack enable pnpm

WORKDIR /app

# Copy package files for caching
COPY package.json pnpm-lock.yaml ./

# Install ALL dependencies (including dev for build tools like @nestjs/cli and prisma)
RUN pnpm install --frozen-lockfile

# Stage 2: Builder - Build the app using all deps
FROM node:20-alpine AS builder

# Enable Corepack
RUN corepack enable pnpm

WORKDIR /app

# Copy all deps from previous stage
COPY --from=deps /app/node_modules ./node_modules

# Copy source code
COPY . .

# Generate Prisma client (requires prisma cli from dev deps)
RUN RUN npx prisma generate

# Build the NestJS app (requires @nestjs/cli from dev deps)
RUN pnpm run build

# Stage 3: Production deps only
FROM node:20-alpine AS prod-deps

# Enable Corepack
RUN corepack enable pnpm

WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml ./

# Install only production dependencies
RUN pnpm install --prod --frozen-lockfile

# Stage 4: Runner - Final minimal image
FROM node:20-alpine

# Enable Corepack (if needed, but not for runtime)
RUN corepack enable pnpm

WORKDIR /app

# Copy production node_modules
COPY --from=prod-deps /app/node_modules ./node_modules

# Copy built app and Prisma schema (for runtime if needed)
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/package.json ./package.json

# Expose port
EXPOSE 3000

# Run the app
CMD ["node", "dist/main"]