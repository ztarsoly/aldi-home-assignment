# Bonus Questions

## Docker
Docker packages an application and its dependencies into an image that runs identically anywhere via containers.
For a QA engineer this means: reproducible environments (no "works on my machine"), pinned browser/driver versions,
disposable test data (a fresh database per run), easy parallelism, and the same setup locally and in CI.

Example: `docker/docker-compose.yml` starts the app under test, waits for its healthcheck, then runs the Playwright
image against it (`BASE_URL=http://mock-app:4200`). A second image (JDK, Maven, Chromium) runs the Selenium/JUnit
suite against the same app. Both write their reports to mounted volumes:

```bash
docker compose -f docker/docker-compose.yml run --rm --build playwright # Playwright (UI + API)
docker compose -f docker/docker-compose.yml run --rm --build selenium   # Selenium/JUnit
docker compose -f docker/docker-compose.yml down
```

## JUnit + Selenium – "Delete Task"
I would set up the data through the API (so the test does not depend on seeded data), drive the UI with Selenium
using stable `data-testid` locators and explicit waits (never `Thread.sleep`), assert that the task disappears, and
clean up in `@AfterEach`. Against a real application I would also cover negative cases, such as cancelling the
confirmation (the task stays) and deleting an already deleted task (a clear message, no crash).
See `selenium-junit/src/test/java/DeleteTaskTest.java`.

## CI integration
In the example workflow (`.github/workflows/playwright.yml`) the tests run automatically on each push and pull request,
or when started manually. The workflow checks out the code, installs dependencies and browsers, starts the app under
test, runs the Playwright and Selenium/JUnit suites, and uploads reports and traces as artifacts.

Tools: GitHub Actions – the one I use day to day with Cypress and Playwright – plus Maven for the Java suite. Jenkins
or GitLab CI would follow the same steps.

I would also make the test jobs required status checks for merging, run a fast smoke subset on PRs and the full suite
nightly, and retry only in CI (2 retries) to surface flaky tests rather than hide them. I would keep secrets in the
CI secret store, and shard or parallelise when the suite grows.
