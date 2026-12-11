#!/usr/bin/env bash
#
# Prints the name of the newest bring-your-own certificate that renew-certs.yml
# has uploaded to a Container Apps environment, or exits non-zero if there is
# none.
#
#   current-cert-name.sh <resource-group> <environment-name> <cert-prefix>
#
# renew-certs.yml uploads every renewal under a fresh name,
# `<cert-prefix>-<UTC timestamp>`, rather than overwriting one fixed name: a
# certificate replaced in place under a name the hostnames are already bound to
# is not reliably picked up by the ingress, which kept serving the old one. So
# anything that binds a hostname (the deploy workflows) has to look the current
# name up instead of hard-coding it. "Newest" means the latest expiry date, and
# the bare `<cert-prefix>` from before the switch still counts as a candidate.

set -euo pipefail

rg="${1:?usage: current-cert-name.sh <resource-group> <environment-name> <cert-prefix>}"
env_name="${2:?usage: current-cert-name.sh <resource-group> <environment-name> <cert-prefix>}"
prefix="${3:?usage: current-cert-name.sh <resource-group> <environment-name> <cert-prefix>}"

name="$(az containerapp env certificate list \
    --resource-group "$rg" \
    --name "$env_name" \
    --output json \
  | jq -r --arg p "$prefix" '
      [ .[] | select(.name == $p or (.name | startswith($p + "-"))) ]
      | sort_by(.properties.expirationDate)
      | last
      | .name // empty')"

if [ -z "$name" ]; then
  echo "::error::No certificate named ${prefix} or ${prefix}-* in ${env_name}. Run renew-certs.yml (workflow_dispatch) first — see BACKEND.md." >&2
  exit 1
fi

echo "$name"
