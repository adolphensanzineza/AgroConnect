
# 1. Use the official Node.js 24 image as the base image
FROM node:24

# 2. Set the working directory inside the Docker container
WORKDIR /app

# 3. Copy package.json and package-lock.json into the container
COPY package*.json ./

# 4. Install exact dependencies, including lifecycle scripts
RUN npm ci --no-audit --no-fund \
    --fetch-retries=5 \
    --fetch-retry-factor=2 \
    --fetch-retry-mintimeout=1000 \
    --fetch-retry-maxtimeout=10000

# 5. Copy the remaining application source code into the container
COPY . .

# 6. Set the application environment to production
ENV NODE_ENV=production

# 7. Set the application port to 3101
ENV PORT=3101

# 8. Run the tests and build the frontend application
RUN npm test && npm run build

# 9. Document that the application uses port 3101
EXPOSE 3101

# 10. Start the AgroConnect Express server
CMD ["sh", "-c", "npm run db:migrate && node src/server.js"]

