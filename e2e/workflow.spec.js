import { test, expect } from "@playwright/test";

test("dashboard, create, edit, note, resolve, filter and delete", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: /Checkout API latency spike/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: "New incident" }).click();
  await page.getByLabel("Incident title").fill("Browser test incident");
  await page.getByLabel("Affected service").fill("Test service");
  await page.getByLabel("Severity", { exact: true }).selectOption("Critical");
  await page.getByLabel("Incident owner").fill("QA tester");
  await page
    .getByLabel("Description")
    .fill("Validates the complete incident lifecycle.");
  await page.getByRole("button", { name: "Create incident" }).click();
  await expect(
    page.getByRole("heading", { name: "Browser test incident" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Edit details" }).click();
  await page.getByLabel("Incident owner").fill("QA lead");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(
    page
      .getByRole("complementary", { name: "Incident details" })
      .getByText("QA lead", { exact: true }),
  ).toBeVisible();
  await page.getByLabel("Add a note").fill("Confirmed by QA");
  await page.getByRole("button", { name: "Add note", exact: true }).click();
  await expect(
    page.getByText("Confirmed by QA", { exact: true }),
  ).toBeVisible();
  await page.getByLabel("Move to").selectOption("Investigating");
  await page.getByLabel("Handoff note").fill("Reviewing logs");
  await page.getByRole("button", { name: "Update status" }).click();
  await expect(
    page.getByText("Open → Investigating: Reviewing logs"),
  ).toBeVisible();
  await page.getByLabel("Move to").selectOption("Resolved");
  await page.getByLabel("Handoff note").fill("Issue fixed");
  await page.getByRole("button", { name: "Update status" }).click();
  await expect(
    page.getByText("Investigating → Resolved: Issue fixed"),
  ).toBeVisible();
  await page.getByRole("button", { name: "Close incident details" }).click();
  await page.getByRole("button", { name: /Resolved incidents/ }).click();
  await page
    .getByRole("textbox", { name: "Search incidents" })
    .fill("Browser test");
  await expect(
    page.getByRole("button", { name: /Browser test incident/ }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("button", { name: /Browser test incident/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Browser test incident/ }).click();
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await page.getByRole("button", { name: "Delete incident" }).click();
  await expect(
    page.getByRole("button", { name: /Browser test incident/ }),
  ).toHaveCount(0);
});

test("search and responsive navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Incident command center" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Toggle navigation" }).click();
  await page
    .getByRole("button", { name: /Active incidents/ })
    .first()
    .click();
  await page
    .getByRole("textbox", { name: "Search incidents" })
    .fill("not-a-match");
  await expect(
    page.getByRole("heading", { name: "No incidents found" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(
    page.getByRole("button", { name: /Checkout API latency spike/ }),
  ).toBeVisible();
});
