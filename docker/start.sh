#!/usr/bin/env bash
set -Eeuo pipefail

export POSTGRES_HOST=127.0.0.1 POSTGRES_PORT=5432
export POSTGRES_USER=labtrack POSTGRES_DB=labtrack
export MINIO_ENDPOINT=127.0.0.1:9000 MINIO_USE_SSL=false MINIO_BUCKET=equipment
export MINIO_PUBLIC_ENDPOINT="${MINIO_PUBLIC_ENDPOINT:-localhost:9000}"
export MINIO_ROOT_USER=labtrack
export JWT_ACCESS_TOKEN_DURATION=15m JWT_REFRESH_TOKEN_DURATION=168h

secrets_dir=/var/lib/postgresql/lab-track-secrets
install -d -m 0700 "$secrets_dir"

load_secret() {
    local file="$secrets_dir/$1"
    if [[ ! -s "$file" ]]; then
        (umask 077; openssl rand -hex 32 > "$file.tmp")
        mv "$file.tmp" "$file"
    fi
    cat "$file"
}

POSTGRES_PASSWORD=$(load_secret postgres)
MINIO_ROOT_PASSWORD=$(load_secret minio)
JWT_SECRET=$(load_secret jwt)
export POSTGRES_PASSWORD MINIO_ROOT_PASSWORD JWT_SECRET

pids=()
stop_services() {
    trap - EXIT TERM INT
    if (( ${#pids[@]} )); then
        kill "${pids[@]}" 2>/dev/null || true
        wait "${pids[@]}" 2>/dev/null || true
    fi
}
trap stop_services EXIT
trap 'exit 143' TERM
trap 'exit 130' INT

wait_until_ready() {
    local pid=$1
    shift
    for (( attempt = 0; attempt < 120; attempt++ )); do
        kill -0 "$pid" 2>/dev/null || return 1
        if "$@" >/dev/null 2>&1; then
            return 0
        fi
        sleep 1
    done
    return 1
}

docker-entrypoint.sh postgres -c listen_addresses=127.0.0.1 &
postgres_pid=$!
pids+=("$postgres_pid")
wait_until_ready "$postgres_pid" pg_isready -h "$POSTGRES_HOST" -p "$POSTGRES_PORT" || {
    echo "PostgreSQL did not become ready" >&2
    exit 1
}

migrate -path /opt/lab-track/migrations \
    -database "postgres://${POSTGRES_USER}:${POSTGRES_PASSWORD}@${POSTGRES_HOST}:${POSTGRES_PORT}/${POSTGRES_DB}?sslmode=disable" up

minio server --address :9000 --console-address 127.0.0.1:9001 /data/minio &
minio_pid=$!
pids+=("$minio_pid")
wait_until_ready "$minio_pid" curl -fsS --max-time 2 http://127.0.0.1:9000/minio/health/ready || {
    echo "MinIO did not become ready" >&2
    exit 1
}

lab-track &
pids+=("$!")
nginx -g 'daemon off;' &
pids+=("$!")

wait -n "${pids[@]}" || exit "$?"
exit 1
