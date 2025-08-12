# ---- Build stage ----
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# ---- Runtime stage ----
FROM nginx:1.27-alpine
RUN echo 'server { listen 8888; server_name _; root /usr/share/nginx/html; location ~* \\.(?:js|css|woff2?|ttf|svg|png|jpg|jpeg|gif|webp)$ { add_header Cache-Control "public, max-age=31536000, immutable"; try_files $uri =404; } location / { try_files $uri /index.html; } gzip on; gzip_types text/plain text/css application/javascript application/json image/svg+xml; }' > /etc/nginx/conf.d/app.conf
COPY --from=builder /app/dist /usr/share/nginx/html