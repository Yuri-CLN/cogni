# Stage 1: Build the application
FROM node:23-alpine3.19 AS builder

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install --legacy-peer-deps

# Copy the rest of the application code
COPY . .

ARG NEXT_PUBLIC_API_BASE_URL
ARG NEXT_PUBLIC_BASE_URL
ARG NEXT_SERVER_API_BASE_URL
ARG NEXT_PUBLIC_APP_VERSION
ARG NEXT_PUBLIC_ATHENA_URL
ENV NEXT_PUBLIC_API_BASE_URL=${NEXT_PUBLIC_API_BASE_URL}
ENV NEXT_PUBLIC_BASE_URL=${NEXT_PUBLIC_BASE_URL}
ENV NEXT_SERVER_API_BASE_URL=${NEXT_SERVER_API_BASE_URL}
ENV NEXT_PUBLIC_APP_VERSION=${NEXT_PUBLIC_APP_VERSION}
ENV NEXT_PUBLIC_ATHENA_URL=${NEXT_PUBLIC_ATHENA_URL}

# Build the application
RUN npm run build

# Stage 2: Serve the application
FROM node:23-alpine3.19

WORKDIR /app

# Copy the built application from the builder stage
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/package.json ./
COPY --from=builder /app/package-lock.json ./
COPY --from=builder /app/next.config.ts ./

# Install only production dependencies
RUN npm install --legacy-peer-deps

# Expose the port the app runs on
EXPOSE 3003
