FROM node:20-alpine

WORKDIR /app

# Install production dependencies first for better layer caching.
COPY package*.json ./
RUN npm install --omit=dev

# Copy the application source.
COPY . .

EXPOSE 3000

CMD ["node", "server.js"]
