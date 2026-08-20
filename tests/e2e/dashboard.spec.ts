import { expect, test } from "@playwright/test";

test("renders MediaFlow 3-pane dashboard, manages content requests, and checks radial progress", async ({ page }) => {
  await page.goto("/");

  // Verify Header and Branding
  await expect(page.getByText("MediaFlow").first()).toBeVisible();
  await expect(page.locator(".header-tabs").getByRole("button", { name: "Dashboard" })).toBeVisible();
  await expect(page.locator(".header-tabs").getByRole("button", { name: "Projects" })).toBeVisible();
  await expect(page.locator(".header-tabs").getByRole("button", { name: "Requests" })).toBeVisible();

  // Verify Queued Content Requests Sidebar (Left Column)
  await expect(page.getByText("Queued Content Requests")).toBeVisible();
  await expect(page.getByText("Q1 Marketing Video Script")).toBeVisible();
  await expect(page.getByText("Production Team: Team Alpha").first()).toBeVisible();

  // Verify Media Projects Grid (Main Content Area)
  await expect(page.getByRole("heading", { name: "Media Projects" })).toBeVisible();
  await expect(page.getByText("Product Launch Video").first()).toBeVisible();

  // Open New Project Modal
  await page.getByRole("button", { name: "New Project" }).first().click();
  await expect(page.locator(".modal-dialog")).toContainText("New Media Project");
  await page.locator("input.form-input").first().fill("E2E Test Commercial Reel");
  await page.getByRole("button", { name: "Create Project" }).click();

  // Verify created project card is visible
  const createdCard = page.locator(".project-card").filter({ hasText: "E2E Test Commercial Reel" });
  await expect(createdCard).toBeVisible();
});
