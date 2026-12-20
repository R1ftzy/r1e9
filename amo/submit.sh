#!/bin/sh
# Submits the committed extension to addons.mozilla.org (listed). Needs AMO_JWT_ISSUER and AMO_JWT_SECRET, from
# https://addons.mozilla.org/developers/addon/api/key/ . AMO refuses a version number it has already seen.
set -eu
cd "$(dirname "$0")/.."
: "${AMO_JWT_ISSUER:?not set}" "${AMO_JWT_SECRET:?not set}"
[ -z "$(git status --porcelain)" ] || { echo "commit first: the source archive is made from the last commit" >&2; exit 1; }
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
git archive --format=zip -o "$tmp/source.zip" HEAD
# the key goes in the environment, not on the command line, where other programs could read it
WEB_EXT_API_KEY="$AMO_JWT_ISSUER" WEB_EXT_API_SECRET="$AMO_JWT_SECRET" npx --yes web-ext@10.10.0 sign --channel=listed \
  --source-dir extension --artifacts-dir "$tmp/out" --amo-metadata amo/metadata.json --upload-source-code "$tmp/source.zip" --approval-timeout 0
