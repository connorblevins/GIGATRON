FROM oven/bun:latest

WORKDIR /app

# Copy lockfiles and package manifest first for better caching
COPY package.json package-lock.json bun.lock tsconfig.json ./
COPY src ./src

# Install production dependencies only
RUN bun install --production

# Run the bot entrypoint
CMD ["bun", "src/index.ts"]
