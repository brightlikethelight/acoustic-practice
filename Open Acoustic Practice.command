#!/bin/zsh
cd "${0:A:h}" || exit 1
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
URL=http://127.0.0.1:48917/
if curl --silent --max-time 1 "${URL}pick.svg" | cmp -s - pick.svg; then
  open "$URL"
  exit
fi
node server.cjs &
pid=$!
trap 'kill "$pid" 2>/dev/null' EXIT
for attempt in {1..40}; do
  if curl --silent --max-time 1 "${URL}pick.svg" | cmp -s - pick.svg; then
    open "$URL"
    wait "$pid"
    exit
  fi
  sleep 0.15
done
echo "Could not launch the practice server. Check that Node is installed and port 48917 is free."
exit 1
