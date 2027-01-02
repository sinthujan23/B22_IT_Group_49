#!/usr/bin/env bash
# Pipeline helper: makes sure the QA Training App answers on http://localhost:8080/api/health.
# If it is not running and APP_JAR is set, starts it and remembers its process id in .app.pid.
set -euo pipefail
HEALTH="http://localhost:8080/api/health"

if curl -sf -m 5 "$HEALTH" >/dev/null; then
  echo "QA Training App is already running."
  exit 0
fi
if [ -z "${APP_JAR:-}" ] || [ ! -f "$APP_JAR" ]; then
  echo "QA Training App is not running and APP_JAR is not set. Start the app first (see README)." >&2
  exit 1
fi

echo "Starting QA Training App: $APP_JAR"
# dontKillMe: Jenkins would otherwise stop the app as soon as this step ends.
# shellcheck disable=SC2086
( cd "$(dirname "$APP_JAR")" && JENKINS_NODE_COOKIE=dontKillMe BUILD_ID=dontKillMe \
    nohup "${APP_JAVA:-java}" -jar "$APP_JAR" ${APP_ARGS:+"$APP_ARGS"} >"$WORKSPACE/app.log" 2>&1 &
  echo $! >"$WORKSPACE/.app.pid" )

for i in $(seq 1 90); do
  if curl -sf -m 5 "$HEALTH" >/dev/null; then
    echo "QA Training App is up after $((i * 2)) seconds."
    exit 0
  fi
  sleep 2
done
echo "QA Training App did not start. Last lines of app.log:" >&2
tail -30 "$WORKSPACE/app.log" >&2
exit 1
