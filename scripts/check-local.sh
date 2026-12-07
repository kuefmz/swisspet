#!/usr/bin/env bash
set -euo pipefail
mkdir -p .cache/tmp
SPC_PORT=${SPC_PORT:-$((3200 + RANDOM % 1000))}
export TEST_ORIGIN="http://127.0.0.1:$SPC_PORT"
node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port "$SPC_PORT" >.cache/server.log 2>&1 &
SPC_PID=$!
trap 'kill "$SPC_PID" 2>/dev/null || true' EXIT
node --input-type=module -e 'for(let i=0;i<100;i++){try{const r=await fetch(process.env.TEST_ORIGIN+"/");if(r.ok)process.exit(0)}catch{}await new Promise(r=>setTimeout(r,100))}process.exit(1)'
npm run validate:seo
PLAYWRIGHT_BROWSERS_PATH=$PWD/.cache/browsers TMPDIR=$PWD/.cache/tmp node scripts/browser-check.mjs

TMPDIR=$PWD/.cache/tmp node scripts/analytics-browser.mjs
TMPDIR=$PWD/.cache/tmp node scripts/draft-planner-browser.mjs
