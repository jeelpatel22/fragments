# Use a specific Node.js version
FROM node:20.6.0

# Metadata
LABEL maintainer="Jeelkumar Patel <jeel2222patel@gmail.com>"
LABEL description="Fragments Node.js microservice"

# Set environment variables
ENV PORT=8080
ENV NPM_CONFIG_LOGLEVEL=warn
ENV NPM_CONFIG_COLOR=false

# Working directory
WORKDIR /app

# Copy dependencies
COPY package*.json ./
RUN npm install

# Copy source code
COPY ./src ./src

# Copy password file for Basic Auth
COPY ./tests/.htpasswd ./tests/.htpasswd

# Expose port
EXPOSE 8080

# Start the server
CMD ["npm", "start"]

