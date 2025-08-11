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

# Copy startup script
COPY ./scripts/startup.sh ./scripts/startup.sh
RUN chmod +x ./scripts/startup.sh

# Install AWS CLI for setup
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl=7.88.1-10+deb12u5 \
    unzip=6.0-28 \
    && curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip" \
    && unzip awscliv2.zip \
    && ./aws/install \
    && rm -rf awscliv2.zip aws \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Expose port
EXPOSE 8080

# Start the server using the startup script
CMD ["./scripts/startup.sh"]

