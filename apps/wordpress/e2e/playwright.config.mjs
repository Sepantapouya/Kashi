// تست e2e افزونه در وردپرس واقعی (WordPress Playground، بدون Docker) با المنتور، Contact Form 7 و ووکامرس.
//   cd apps/wordpress && npm run test:e2e
import { defineConfig, devices } from "@playwright/test";

const PORT = 9400;
export default defineConfig({
  testDir: ".",
  timeout: 90_000,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: process.env.CI ? [["list"], ["github"], ["html", { open: "never", outputFolder: "../playwright-report" }]] : "list",
  outputDir: "../test-results",
  use: { baseURL: `http://127.0.0.1:${PORT}`, locale: "fa-IR", ...devices["Desktop Chrome"] },
  webServer: {
    command: "npm run playground",
    cwd: "..",
    url: `http://127.0.0.1:${PORT}/plain/`,
    timeout: 300_000,
    // CI starts Playground in its own step (to keep its log); locally Playwright starts it
    reuseExistingServer: true,
  },
});
