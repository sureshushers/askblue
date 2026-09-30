#!/bin/bash
set -euo pipefail

# Required at container start:
#   GITHUB_REPO           e.g. sureshushers/askblue
#   RUNNER_REG_TOKEN_PAT  fine-grained PAT scoped to this repo with
#                         "Administration: write" (needed to mint a runner
#                         registration token - a DIFFERENT permission than
#                         the Actions:write token used for dispatching runs)
# Optional:
#   RUNNER_LABELS         default: askblue-local
#   RUNNER_NAME_PREFIX    default: askblue-local

: "${GITHUB_REPO:?GITHUB_REPO is required, e.g. sureshushers/askblue}"
: "${RUNNER_REG_TOKEN_PAT:?RUNNER_REG_TOKEN_PAT is required (fine-grained PAT with Administration: write)}"

LABELS="${RUNNER_LABELS:-askblue-local}"
NAME="${RUNNER_NAME_PREFIX:-askblue-local}-$(hostname)"

REG_TOKEN=$(curl -sf -X POST \
  -H "Authorization: Bearer ${RUNNER_REG_TOKEN_PAT}" \
  -H "Accept: application/vnd.github+json" \
  -H "X-GitHub-Api-Version: 2022-11-28" \
  "https://api.github.com/repos/${GITHUB_REPO}/actions/runners/registration-token" \
  | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>console.log(JSON.parse(d).token))")

if [ -z "$REG_TOKEN" ]; then
  echo "Failed to obtain a runner registration token. Check RUNNER_REG_TOKEN_PAT's permissions." >&2
  exit 1
fi

./config.sh \
  --url "https://github.com/${GITHUB_REPO}" \
  --token "$REG_TOKEN" \
  --name "$NAME" \
  --labels "$LABELS" \
  --unattended \
  --ephemeral \
  --replace

cleanup() {
  echo "Deregistering runner..."
  # Removal needs its own token type - the registration token above can't be
  # reused here.
  REMOVE_TOKEN=$(curl -sf -X POST \
    -H "Authorization: Bearer ${RUNNER_REG_TOKEN_PAT}" \
    -H "Accept: application/vnd.github+json" \
    -H "X-GitHub-Api-Version: 2022-11-28" \
    "https://api.github.com/repos/${GITHUB_REPO}/actions/runners/remove-token" \
    | node -e "let d='';process.stdin.on('data',c=>d+=c);process.stdin.on('end',()=>console.log(JSON.parse(d).token))" 2>/dev/null || true)
  if [ -n "$REMOVE_TOKEN" ]; then
    ./config.sh remove --token "$REMOVE_TOKEN" || true
  fi
}
trap cleanup EXIT

# --ephemeral: this process exits after exactly one job. docker-compose's
# `restart: always` then spins up a fresh container (clean node_modules,
# clean browser profile state) that re-registers for the next job.
./run.sh
