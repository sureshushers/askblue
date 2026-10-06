# CI image for the `test` job in .github/workflows/playwright.yml: the official
# Playwright image plus Google Chrome (playwright.config.ts uses channel: 'chrome',
# which the official image doesn't include). With Chrome and its OS dependencies
# baked in, test jobs skip the browser and OS-dependency install steps.
#
# Built and pushed to ghcr.io/sureshushers/askblue-playwright by
# .github/workflows/ci-image.yml. Keep the tag in sync with @playwright/test in
# package.json, and bump the image tag used in playwright.yml at the same time.
FROM mcr.microsoft.com/playwright:v1.62.1-noble

RUN npx --yes playwright@1.62.1 install --with-deps chrome \
    && google-chrome --version
