#!/bin/sh
# Wait until GitHub Pages has issued the HTTPS certificate for the custom domain, then enforce HTTPS.
i=0
while [ $i -lt 90 ]; do
  s=$(gh api repos/saranpol/kafai/pages --jq '.https_certificate.state // "none"')
  if [ "$s" = "approved" ]; then
    gh api -X PUT repos/saranpol/kafai/pages -F https_enforced=true >/dev/null && echo "approved, https enforced"
    exit 0
  fi
  i=$((i+1))
  sleep 20
done
echo "not approved after 30 min: $s"
exit 1
