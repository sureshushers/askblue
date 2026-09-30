# Self-hosted GitHub Actions runner for the `test` job in
# .github/workflows/playwright.yml, with Chrome baked in at build time so
# there's no per-run "install browsers" step - the browser is just already
# there when the container starts.
#
# Matches the Playwright version pinned in package.json (@playwright/test).
# Bump the tag here whenever that version changes.
FROM mcr.microsoft.com/playwright:v1.62.1-noble

ARG RUNNER_VERSION=2.321.0
# TARGETARCH is auto-populated by Docker BuildKit as "amd64"/"arm64" - GitHub's
# runner release assets are named "x64"/"arm64" instead, so it's mapped below
# rather than used directly (a naming collision here would silently break the
# download URL, e.g. on Apple Silicon).
ARG TARGETARCH

# Explicit and shared regardless of which user runs `playwright install` vs
# `playwright test` - avoids a per-home-directory cache path mismatch
# between the root-run install step below and the runner user at test time.
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright

RUN apt-get update \
    && apt-get install -y --no-install-recommends curl jq git ca-certificates \
    && rm -rf /var/lib/apt/lists/*

RUN useradd -m runner \
    && mkdir -p /home/runner/actions-runner \
    && cd /home/runner/actions-runner \
    && case "${TARGETARCH:-amd64}" in \
         amd64) GH_ARCH=x64 ;; \
         arm64) GH_ARCH=arm64 ;; \
         *) echo "Unsupported TARGETARCH: ${TARGETARCH}" >&2; exit 1 ;; \
       esac \
    && curl -fsSL -o runner.tar.gz \
       "https://github.com/actions/runner/releases/download/v${RUNNER_VERSION}/actions-runner-linux-${GH_ARCH}-${RUNNER_VERSION}.tar.gz" \
    && tar xzf runner.tar.gz \
    && rm runner.tar.gz \
    && chown -R runner:runner /home/runner

# Chrome only (matches playwright.config.ts's `channel: "chrome"` project) -
# baked into the image so it never needs installing at job-run time.
RUN npx --yes playwright@1.62.1 install --with-deps chrome

USER runner
WORKDIR /home/runner/actions-runner

COPY --chown=runner:runner entrypoint.sh /home/runner/entrypoint.sh
RUN chmod +x /home/runner/entrypoint.sh

ENTRYPOINT ["/home/runner/entrypoint.sh"]
