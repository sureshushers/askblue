# Local self-hosted runner (POC)

Runs the `test` job of `.github/workflows/playwright.yml` on this machine
instead of GitHub's shared runner pool, to cut out queueing and the
per-run "install browsers" cold start (Chrome is baked into the image).

**Limitation, on purpose, not hidden**: jobs queue indefinitely if this
machine is asleep, Docker isn't running, or the container isn't up. Fine for
a POC with a known operator; not a substitute for a real always-on host.

## One-time setup

1. Create a fine-grained PAT scoped to **only** this repo, with
   **Administration: write** permission, at
   https://github.com/settings/personal-access-tokens/new
   (this is a *different* permission than the `GITHUB_DISPATCH_TOKEN` used
   elsewhere - runner registration/removal specifically needs
   Administration access, dispatching a run only needs Actions access).
2. `cp runner/.env.example runner/.env` and paste the token in as
   `RUNNER_REG_TOKEN_PAT`.
3. `cd runner && docker compose up -d --build`

## Verify it registered

GitHub repo → Settings → Actions → Runners. You should see an `askblue-local`
runner with status "Idle".

## Switching CI to use it

Once the runner shows as Idle, change `.github/workflows/playwright.yml`'s
`test` job from `runs-on: ubuntu-latest` to
`runs-on: [self-hosted, askblue-local]` - **not before**, or every future
`test` job (including regular pushes, not just platform-dispatched runs)
will hang waiting for a runner that doesn't exist yet.

## Day to day

- Logs: `docker compose logs -f`
- Stop: `docker compose down`
- After a Playwright/Chrome version bump in `package.json`, update the
  `FROM mcr.microsoft.com/playwright:vX.Y.Z-noble` tag in `Dockerfile` to
  match, then `docker compose up -d --build`.

## Scaling later

Add more runners with the same `RUNNER_LABELS` (more `docker compose`
instances, or a second `runner:` service with `deploy.replicas`) - GitHub
Actions load-balances queued jobs across any idle runner with a matching
label automatically, no extra configuration needed. Moving to a cloud VM
later is the same image, just a different host running `docker compose`.
