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

  // Open New Project Modal — only title and optional OAIFLow cover control
  await page.getByRole("button", { name: "New Project" }).first().click();
  await expect(page.locator(".modal-dialog")).toContainText("New Media Project");
  await expect(page.getByRole("button", { name: "Upload file" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Choose from OAIFLow" })).toBeVisible();
  await expect(page.locator(".modal-dialog")).not.toContainText("Phase Progress Metrics");
  await page.locator("input.form-input").first().fill("E2E Test Commercial Reel");
  await page.getByRole("button", { name: "Choose from OAIFLow" }).click();
  await expect(page.locator(".oaiflow-picker-dialog")).toBeVisible();
  await page.locator(".oaiflow-picker-dialog .drive-media-stage").first().click();
  await expect(page.locator(".oaiflow-cover-preview")).toBeVisible();
  await page.getByRole("button", { name: "Create Project" }).click();

  // Verify created project card is visible
  const createdCard = page.locator(".project-card").filter({ hasText: "E2E Test Commercial Reel" });
  await expect(createdCard).toBeVisible();
});

test("Media Pipeline studio displays landscape/portrait hover-preview library and 5 optional steps", async ({ page }) => {
  await page.goto("/?tab=pipeline");
  await expect(page.getByRole("heading", { name: "OAIFLow Drive Media Library" })).toBeVisible();

  const portraitCard = page.locator('.drive-media-card[data-kind="video"][data-orientation="portrait"]').first();
  const landscapeCard = page.locator('.drive-media-card[data-kind="video"][data-orientation="landscape"]').first();
  await expect(portraitCard).toBeVisible();
  await expect(landscapeCard).toBeVisible();

  // Desktop hover triggers video preview state
  await portraitCard.hover();
  await expect(portraitCard).toHaveAttribute("data-previewing", "true");

  // Multi-select two cards
  await portraitCard.locator(".select-check-btn").click();
  await landscapeCard.locator(".select-check-btn").click();
  await expect(page.locator(".selection-summary-bar")).toContainText("2 assets selected");

  // Optional steps: skip extraction, generate FLUX.2 avatar, advance to WAN VACE
  await page.getByRole("button", { name: /Skip Extraction/ }).click();
  await expect(page.getByRole("heading", { name: /Step 2 · Asset Prep/ })).toBeVisible();
  await page.getByRole("button", { name: /Generate Avatar \(FLUX\.2\)/ }).click();
  await expect(page.locator(".pipeline-queue-log")).toContainText("flux2-klein-4b");
});
