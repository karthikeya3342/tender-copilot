import { test, expect } from "@playwright/test";

test.describe("Tender Copilot critical public & routing flows", () => {
  test("landing page renders and links to login and signup", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText("TenderCopilot")).toBeVisible();
    await expect(page.getByRole("link", { name: /Get Started/i }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /Sign In/i })).toBeVisible();
  });

  test("unauthenticated access to /dashboard redirects to /login", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByText("Welcome back")).toBeVisible();
  });

  test("signup page allows choosing MSME or Explorer role", async ({ page }) => {
    await page.goto("/signup");
    await expect(page.getByText(/How will you use TenderCopilot/i)).toBeVisible();
  });

  test("unknown route renders 404 page", async ({ page }) => {
    await page.goto("/this-route-does-not-exist");
    await expect(page.getByText("404")).toBeVisible();
    await expect(page.getByRole("link", { name: /Back to Home/i })).toBeVisible();
  });
});
