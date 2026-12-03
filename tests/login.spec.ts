import { test, expect } from "@playwright/test";

import { LoginPage } from "../pages/login.page";

const validEmail = process.env.TEST_USER_EMAIL || "qa.engineer@example.com";
const validPassword = process.env.TEST_USER_PASSWORD || "ValidPass123!";

test.describe("Login UI tests", () => {

  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test("Logs in with valid credentials and lands on the dashboard", async () => {
    await loginPage.login(validEmail, validPassword);
    await expect(loginPage.page).toHaveURL(/\/dashboard/);
    await expect(loginPage.page.getByRole("heading", { name: /welcome|dashboard/i })).toBeVisible();
  });

  test("Shows an error and stays on /login for an invalid password", async () => {
    await loginPage.login(validEmail, "WrongPassword999!");
    await expect(loginPage.page).toHaveURL(/\/login/);
    await expect(loginPage.errorAlert).toBeVisible();
    await expect(loginPage.errorAlert).toContainText(/invalid email or password/i);
  });

  test("Keeps the submit button disabled while the form is invalid", async () => {
    await loginPage.emailInput.fill("invalid-email-format");
    await loginPage.passwordInput.fill("something");
    await expect(loginPage.submitButton).toBeDisabled();
    await loginPage.emailInput.fill(validEmail);
    await expect(loginPage.submitButton).toBeEnabled();
  });

});
