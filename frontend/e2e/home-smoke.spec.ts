import { expect, test, type ConsoleMessage, type Page } from "@playwright/test";

interface BrowserErrorTracker {
  readonly consoleErrors: string[];
  readonly pageErrors: string[];
}

function attachBrowserErrorTracker(page: Page): BrowserErrorTracker {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];

  page.on("console", (message: ConsoleMessage) => {
    if (message.type() === "error") {
      consoleErrors.push(message.text());
    }
  });

  page.on("pageerror", (error: Error) => {
    pageErrors.push(error.message);
  });

  return { consoleErrors, pageErrors };
}

test.describe("Home smoke page", () => {
  test("renders initial ready state with zero console or page errors", async ({ page }) => {
    const tracker = attachBrowserErrorTracker(page);

    await page.goto("/");

    await expect(page.getByRole("heading", { level: 1, name: "Poteto Trust Lab" })).toBeVisible();
    await expect(page.getByTestId("status-badge")).toHaveText("Ready");
    await expect(page.getByTestId("status-badge")).toHaveAttribute("data-state", "idle");
    await expect(page.getByLabel("Smoke check note")).toBeVisible();
    await expect(page.getByRole("button", { name: "Submit note" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Cancel" })).toBeVisible();
    await expect(page.getByTestId("result-message")).toHaveText("No smoke note submitted yet.");
    await expect(page.getByTestId("submission-count")).toHaveText("0");

    expect(tracker.consoleErrors).toEqual([]);
    expect(tracker.pageErrors).toEqual([]);
  });

  test("submits a valid note, trims whitespace, and transitions to Saved", async ({ page }) => {
    const tracker = attachBrowserErrorTracker(page);

    await page.goto("/");

    const noteInput = page.getByLabel("Smoke check note");
    await noteInput.fill("  Verify home smoke flow  ");
    await page.getByRole("button", { name: "Submit note" }).click();

    await expect(page.getByTestId("status-badge")).toHaveText("Saved");
    await expect(page.getByTestId("status-badge")).toHaveAttribute("data-state", "submitted");
    await expect(page.getByTestId("result-message")).toHaveText("Saved: Verify home smoke flow");
    await expect(page.getByTestId("submission-count")).toHaveText("1");
    await expect(noteInput).toHaveValue("");

    expect(tracker.consoleErrors).toEqual([]);
    expect(tracker.pageErrors).toEqual([]);
  });

  test("rejects empty and whitespace-only submissions without incrementing count", async ({ page }) => {
    const tracker = attachBrowserErrorTracker(page);

    await page.goto("/");

    const submitButton = page.getByRole("button", { name: "Submit note" });
    await submitButton.click();

    await expect(page.getByTestId("status-badge")).toHaveText("Validation Error");
    await expect(page.getByTestId("status-badge")).toHaveAttribute("data-state", "error");
    await expect(page.getByRole("alert")).toHaveText(
      "Please enter a non-empty note before submitting.",
    );
    await expect(page.getByTestId("submission-count")).toHaveText("0");

    await page.getByLabel("Smoke check note").fill("     ");
    await submitButton.click();

    await expect(page.getByRole("alert")).toBeVisible();
    await expect(page.getByTestId("submission-count")).toHaveText("0");

    expect(tracker.consoleErrors).toEqual([]);
    expect(tracker.pageErrors).toEqual([]);
  });

  test("clears draft and error on Cancel and recovers on next valid submission", async ({ page }) => {
    const tracker = attachBrowserErrorTracker(page);

    await page.goto("/");

    const noteInput = page.getByLabel("Smoke check note");
    const submitButton = page.getByRole("button", { name: "Submit note" });

    await submitButton.click();
    await expect(page.getByRole("alert")).toBeVisible();

    await noteInput.fill("abandoned draft");
    await page.getByRole("button", { name: "Cancel" }).click();

    await expect(page.getByTestId("status-badge")).toHaveText("Cancelled");
    await expect(page.getByTestId("status-badge")).toHaveAttribute("data-state", "cancelled");
    await expect(noteInput).toHaveValue("");
    await expect(page.getByRole("alert")).toBeHidden();
    await expect(page.getByTestId("result-message")).toHaveText(
      "Draft cleared. Ready for next input.",
    );

    await noteInput.fill("Recovered smoke check");
    await submitButton.click();

    await expect(page.getByTestId("status-badge")).toHaveText("Saved");
    await expect(page.getByTestId("status-badge")).toHaveAttribute("data-state", "submitted");
    await expect(page.getByTestId("result-message")).toHaveText("Saved: Recovered smoke check");
    await expect(page.getByTestId("submission-count")).toHaveText("1");

    expect(tracker.consoleErrors).toEqual([]);
    expect(tracker.pageErrors).toEqual([]);
  });
});
