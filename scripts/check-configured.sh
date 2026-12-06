#!/usr/bin/env bash
set -euo pipefail
mkdir -p .cache/tmp
# Isolated local fixture only. Restore the committed configuration even after failure.
cp src/content/business.json .cache/business-before-configured-check.json
SPC_PID=''
cleanup() {
  cp .cache/business-before-configured-check.json src/content/business.json
  if [[ -n "$SPC_PID" ]]; then kill "$SPC_PID" 2>/dev/null || true; fi
}
trap cleanup EXIT
node --input-type=module - <<'JS'
import {readFileSync,writeFileSync} from 'node:fs';
const path='src/content/business.json';
const configuration=JSON.parse(readFileSync(path,'utf8'));
Object.assign(configuration,{operator:{name:'Local test fixture',address:'Test fixture only',email:'fixture@example.invalid',privacyContact:'privacy@example.invalid'},privacyNoticeVersion:'test-only',trustedClientIpHeader:'x-test-ip',whatsapp:'+41000000000',deploymentEnvironment:'preview'});
configuration.features={enquiries:true,legalContentApproved:true,analytics:false};
configuration.googleSheets={webAppUrl:'https://script.google.com/macros/s/test/exec',adapterVerified:true};
writeFileSync(path,JSON.stringify(configuration,null,2)+'\n');
JS
export SPC_TEST_BUILD_DIR=.next-configured
export SHEETS_SHARED_SECRET='local-test-only-secret-more-than-32-characters'
export TMPDIR=$PWD/.cache/tmp
export TEST_ORIGIN=http://127.0.0.1:4300
npm run build
node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 4300 >.cache/configured-server.log 2>&1 &
SPC_PID=$!
node --input-type=module -e 'for(let i=0;i<100;i++){try{const r=await fetch(process.env.TEST_ORIGIN+"/");if(r.ok)process.exit(0)}catch{}await new Promise(r=>setTimeout(r,100))}process.exit(1)'
node scripts/configured-browser.mjs
