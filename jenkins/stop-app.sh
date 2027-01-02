#!/usr/bin/env bash
# Pipeline helper: stops the QA Training App only if this build started it (see ensure-app.sh).
PID_FILE="${WORKSPACE:-.}/.app.pid"
if [ -f "$PID_FILE" ]; then
  kill "$(cat "$PID_FILE")" 2>/dev/null && echo "Stopped the QA Training App started by this build."
  rm -f "$PID_FILE"
fi
