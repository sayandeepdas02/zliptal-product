#!/usr/bin/env bash
# Post-deploy smoke checks that need no credentials. Usage: BASE=https://zliptal.com ./web/scripts/smoke-prod.sh
set -u
BASE="${BASE:?set BASE, e.g. https://zliptal.com}"
fail=0
check() { # name expected_status url [curl args...]
  local name="$1" want="$2" url="$3"; shift 3
  local got; got=$(curl -s -o /dev/null -m 30 -w '%{http_code}' "$@" "$url")
  if [ "$got" = "$want" ]; then echo "PASS  $name ($got)"; else echo "FAIL  $name (wanted $want, got $got)"; fail=1; fi
}
check "health + database"            200 "$BASE/api/health"
check "health alias"                 200 "$BASE/health"
check "home page"                    200 "$BASE/"
check "pricing page"                 200 "$BASE/pricing"
check "sign-in page"                 200 "$BASE/sign-in"
check "sitemap"                      200 "$BASE/sitemap.xml"
check "API rejects no token (JSON)"  401 "$BASE/api/v1/jobs"
check "public API is CORS-enabled"   404 "$BASE/api/v1/public/jobs/nope/nope" -H "Origin: https://example.org"
check "drain endpoint needs a secret" 401 "$BASE/api/internal/queue/drain"
check "webhook rejects bad signature" 400 "$BASE/api/v1/webhooks/clerk" -X POST -H 'content-type: application/json' -d '{}'
check "test tokens are off"          404 "$BASE/api/v1/auth/test-token" -X POST -H 'content-type: application/json' -d '{"email":"x@example.com"}'
exit $fail
