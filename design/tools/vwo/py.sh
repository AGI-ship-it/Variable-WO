#!/bin/sh
# Runs a script with Python 3.12 or newer, which the builder needs.
for p in python3.14 python3.13 python3.12 python3; do
  if command -v "$p" >/dev/null 2>&1 && "$p" -c 'import sys; sys.exit(sys.version_info < (3, 12))' 2>/dev/null; then exec "$p" "$@"; fi
done
echo "Python 3.12 or newer is needed. Install it from python.org or with: uv python install 3.13" >&2
exit 1
