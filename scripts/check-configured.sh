#!/usr/bin/env bash
set -euo pipefail
mkdir -p .cache/tmp
# Dedicated local fixtures only. Never deploy this configuration or point it at a live spreadsheet.
export SPC_TEST_BUILD_DIR=.next-configured
export OPERATOR_NAME='Local test fixture'
export OPERATOR_ADDRESS='Test fixture only'
export OPERATOR_EMAIL='fixture@example.invalid'
export PRIVACY_CONTACT_EMAIL='privacy@example.invalid'
export PRIVACY_NOTICE_VERSION='test-only'
export LEGAL_CONTENT_APPROVED=true
export ENQUIRIES_ENABLED=true
export SHEETS_WEB_APP_URL='https://script.google.com/macros/s/test/exec'
export SHEETS_SHARED_SECRET='local-test-only-secret-more-than-32-characters'
export TRUSTED_CLIENT_IP_HEADER=x-test-ip
export BUSINESS_WHATSAPP=+41000000000
export DEPLOYMENT_ENV=preview
export TMPDIR=$PWD/.cache/tmp
export TEST_ORIGIN=http://127.0.0.1:4300
npm run build
node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 4300 >.cache/configured-server.log 2>&1 &
SPC_PID=$!
trap 'kill "$SPC_PID" 2>/dev/null || true' EXIT
node --input-type=module -e 'for(let i=0;i<100;i++){try{const r=await fetch(process.env.TEST_ORIGIN+"/");if(r.ok)process.exit(0)}catch{}await new Promise(r=>setTimeout(r,100))}process.exit(1)'
node scripts/configured-browser.mjs
