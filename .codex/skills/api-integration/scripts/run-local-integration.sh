#!/usr/bin/env bash
set -Eeuo pipefail

ROOT_DIR="${ROOT_DIR:-$(pwd)}"
TIMEOUT_SECONDS="${TIMEOUT_SECONDS:-90}"
LOG_DIR="${LOG_DIR:-$(mktemp -d /tmp/api-integration.XXXXXX)}"

API_CMD="${API_CMD:-pnpm --filter api start:dev}"
ADMIN_CMD="${ADMIN_CMD:-pnpm --filter admin dev -- --host 127.0.0.1 --port 5173 --strictPort}"
STOREFRONT_CMD="${STOREFRONT_CMD:-pnpm --filter storefront dev -- --host 127.0.0.1 --port 5174 --strictPort}"

API_HEALTH_URL="${API_HEALTH_URL:-http://127.0.0.1:3000/api/health}"
ADMIN_URL="${ADMIN_URL:-http://127.0.0.1:5173}"
STOREFRONT_URL="${STOREFRONT_URL:-http://127.0.0.1:5174}"
VERIFY_COMMAND="${VERIFY_COMMAND:-}"

PIDS=()
NAMES=()
LOGS=()
FAILED=0

log() {
  printf '[api-integration] %s\n' "$*"
}

kill_tree() {
  local pid="$1"
  local child

  if ! kill -0 "$pid" 2>/dev/null; then
    return 0
  fi

  while read -r child; do
    if [ -n "$child" ]; then
      kill_tree "$child"
    fi
  done < <(pgrep -P "$pid" 2>/dev/null || true)

  kill "$pid" 2>/dev/null || true
}

cleanup() {
  local i
  log "stopping local dev servers"

  for i in "${!PIDS[@]}"; do
    kill_tree "${PIDS[$i]}"
  done

  for i in "${!PIDS[@]}"; do
    wait "${PIDS[$i]}" 2>/dev/null || true
  done

  log "logs: $LOG_DIR"
}

show_logs() {
  local i
  for i in "${!LOGS[@]}"; do
    printf '\n--- %s (%s) ---\n' "${NAMES[$i]}" "${LOGS[$i]}"
    tail -n 80 "${LOGS[$i]}" 2>/dev/null || true
  done
}

on_exit() {
  local status=$?
  cleanup

  if [ "$status" -ne 0 ] || [ "$FAILED" -ne 0 ]; then
    show_logs
  fi

  exit "$status"
}
trap on_exit EXIT INT TERM

start_server() {
  local name="$1"
  local command="$2"
  local logfile="$LOG_DIR/$name.log"

  log "starting $name: $command"
  (
    cd "$ROOT_DIR"
    exec bash -lc "$command"
  ) >"$logfile" 2>&1 &

  PIDS+=("$!")
  NAMES+=("$name")
  LOGS+=("$logfile")
}

wait_for_url() {
  local name="$1"
  local url="$2"
  local deadline=$((SECONDS + TIMEOUT_SECONDS))

  log "waiting for $name at $url"

  while [ "$SECONDS" -lt "$deadline" ]; do
    if curl -fsS --max-time 5 "$url" >/dev/null 2>&1; then
      log "$name is reachable"
      return 0
    fi
    sleep 2
  done

  FAILED=1
  log "ERROR: $name did not become reachable at $url within ${TIMEOUT_SECONDS}s"
  return 1
}

mkdir -p "$LOG_DIR"

start_server api "$API_CMD"
start_server admin "$ADMIN_CMD"
start_server storefront "$STOREFRONT_CMD"

wait_for_url api "$API_HEALTH_URL"
wait_for_url admin "$ADMIN_URL"
wait_for_url storefront "$STOREFRONT_URL"

if [ -n "$VERIFY_COMMAND" ]; then
  log "running verify command: $VERIFY_COMMAND"
  (
    cd "$ROOT_DIR"
    bash -lc "$VERIFY_COMMAND"
  ) | tee "$LOG_DIR/verify.log"
fi

log "integration startup checks passed"
