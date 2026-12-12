# Use Node.js 22 Alpine Linux as the lightweight base image
FROM node:22-alpine

# Set the working directory inside the container
WORKDIR /app

# Copy package.json and package-lock.json first
# This helps Docker cache dependency installation
COPY package*.json ./

# Install production dependencies only
# Development dependencies are excluded to reduce image size
RUN npm ci --omit=dev

# Copy the complete backend source code into the container
COPY . .

# Create uploads directory and assign ownership to the non-root node user
# Security Benefit:
# Runs the application with a non-root user instead of root.
# Reduces security risks by limiting container privileges.
# Ensures the node user has permission to write uploaded files.
# Follows the Principle of Least Privilege (PoLP).
RUN mkdir -p /app/uploads && chown -R node:node /app
RUN mkdir -p /app/uploads && chown -R node:node /app

# Set the application environment to production
ENV NODE_ENV=production

# Expose port 5000 for the backend application
EXPOSE 5000

# Run the application as a non-root user for better security
USER node

# Start the backend application
CMD ["npm", "start"]
