FROM golang:1.27.3-bookworm AS backend
WORKDIR /app
COPY src/backend/go.mod src/backend/go.sum ./
RUN go mod download
COPY src/backend/ ./
RUN CGO_ENABLED=0 go build -o /lab-track ./cmd

FROM node:22-alpine AS frontend
WORKDIR /app
COPY src/frontend/package*.json ./
RUN npm ci
COPY src/frontend/ ./
RUN VITE_API_URL=/api/v1 npm run build

FROM dappros/minio:RELEASE.2025-09-07T16-13-09Z AS minio
FROM migrate/migrate:v4.20.1 AS migrate
FROM postgres:18.6-bookworm
RUN apt-get update && apt-get install -y --no-install-recommends curl nginx openssl tini \
    && rm -rf /var/lib/apt/lists/* /etc/nginx/sites-enabled/default
COPY --from=backend /lab-track /usr/local/bin/lab-track
COPY --from=frontend /app/dist /var/www/lab-track
COPY --from=minio /usr/bin/minio /usr/local/bin/minio
COPY --from=migrate /usr/local/bin/migrate /usr/local/bin/migrate
COPY migrations /opt/lab-track/migrations
COPY docker/nginx.conf /etc/nginx/conf.d/lab-track.conf
COPY docker/start.sh /opt/lab-track/start.sh
VOLUME ["/var/lib/postgresql", "/data/minio"]
EXPOSE 8081 9000
ENTRYPOINT ["/usr/bin/tini", "--", "/bin/bash", "/opt/lab-track/start.sh"]
CMD []
