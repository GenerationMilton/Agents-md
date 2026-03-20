import { test, expect } from "@playwright/test";

declare global {
  interface Window {
    __KANBAN_DND_READY__?: boolean;
  }
}

test.describe("Kanban MVP", () => {
  test("renders dummy data (5 columns + starter cards)", async ({ page }) => {
    await page.goto("/");

    const columns = [
      { id: "backlog", name: "Backlog" },
      { id: "in_progress", name: "In Progress" },
      { id: "review", name: "Review" },
      { id: "testing", name: "Testing" },
      { id: "done", name: "Done" },
    ];

    for (const col of columns) {
      const input = page.getByTestId(`column-rename-${col.id}`);
      await expect(input).toHaveValue(col.name);
      await expect(page.getByTestId(`column-${col.id}`)).toBeVisible();
    }

    await expect(page.getByText("Write spec")).toBeVisible();
    await expect(page.getByText("Implement UI")).toBeVisible();
    await expect(page.getByText("Run tests")).toBeVisible();
  });

  test("renames a column", async ({ page }) => {
    await page.goto("/");

    const backlogInput = page.getByTestId("column-rename-backlog");
    await backlogInput.fill("Ideas");
    await expect(backlogInput).toHaveValue("Ideas");
  });

  test("adds a card to a column", async ({ page }) => {
    await page.goto("/");

    const title = "E2E added card";
    await page.getByTestId("add-card-backlog").click();
    await page.getByTestId("add-card-title-backlog").fill(title);
    await page.getByTestId("add-card-details-backlog").fill("E2E card details");
    await page.getByTestId("submit-add-card-backlog").click();

    await expect(page.getByText(title)).toBeVisible();
  });

  test("drags a card between columns", async ({ page }) => {
    await page.goto("/");
    await page.waitForFunction(() => window.__KANBAN_DND_READY__ === true);

    const card = page.getByTestId("card-card_1");
    const backlog = page.getByTestId("column-backlog");
    const done = page.getByTestId("column-done");

    const start = await card.boundingBox();
    const end = await done.boundingBox();
    if (!start || !end) throw new Error("Missing bounding boxes for drag test");

    await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
    await page.mouse.down();
    await page.mouse.move(end.x + end.width / 2, end.y + end.height / 2, { steps: 20 });
    await page.mouse.up();

    await page.waitForTimeout(200);

    await expect(done.getByTestId("card-card_1")).toHaveCount(1);
    await expect(backlog.getByTestId("card-card_1")).toHaveCount(0);
  });

  test("reorders within a column", async ({ page }) => {
    await page.goto("/");
    await page.waitForFunction(() => window.__KANBAN_DND_READY__ === true);

    const backlog = page.getByTestId("column-backlog");
    const card1 = page.getByTestId("card-card_1");
    const card2 = page.getByTestId("card-card_2");

    // Move card_2 above card_1 within Backlog.
    const start = await card2.boundingBox();
    const end = await card1.boundingBox();
    if (!start || !end) throw new Error("Missing bounding boxes for reorder test");

    await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
    await page.mouse.down();
    await page.mouse.move(end.x + end.width / 2, end.y + end.height / 2, { steps: 20 });
    await page.mouse.up();

    await page.waitForTimeout(200);

    const backlogCards = backlog.locator('article[data-testid^="card-card_"]');
    await expect(backlogCards.nth(0)).toHaveAttribute("data-testid", "card-card_2");
    await expect(backlogCards.nth(1)).toHaveAttribute("data-testid", "card-card_1");
  });

  test("deletes a card", async ({ page }) => {
    await page.goto("/");

    const deleteButton = page.getByTestId("delete-card-card_2");
    await deleteButton.click();

    await expect(page.getByTestId("card-card_2")).toHaveCount(0);
  });
});

