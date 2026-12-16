import { expect, test } from "@playwright/test";

test("work-lab edits, restores and passes the same design into the brief", async ({
  page
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/work");
  const lab = page.getByRole("region", { name: "Design Lab" });
  const button = (name: string) => lab.getByRole("button", { name, exact: true });
  const preview = lab.getByRole("region", { name: "Design preview" });
  await expect(lab.locator("#design-tools button")).toHaveCount(12);
  await button("Restaurant").click();
  await expect(preview).toContainText("Double down.");
  await button("Edit headline").click();
  const title = lab.getByLabel("Headline", { exact: true });
  await title.fill("Café Montréal & Co.");
  await button("Undo").click();
  await expect(title).toHaveValue("Double down.");
  await button("Redo").click();
  await expect(title).toHaveValue("Café Montréal & Co.");
  await lab.getByLabel("Primary goal").selectOption("quote");
  await expect(preview).toContainText("Request a quote");
  await button("Layout").click();
  await button("Panorama").click();
  await button("Colors").click();
  await expect(lab.locator("#design-tools button")).toHaveCount(24);
  await button("Blue ice").click();
  await lab.getByLabel("Base", { exact: true }).fill("#031234");
  await lab.getByLabel("Accent", { exact: true }).fill("#c71585");
  await button("Images").click();
  await button("Arch").click();
  await button("Lake").click();
  await button("Type").click();
  await button("Fraunces").click();
  await button("Leaf").click();
  await button("Effects").click();
  await button("Dots").click();
  await button("Still").click();
  await button("Glow").click();
  await button("Pages").click();
  await button("Booking").click();
  await button("Expand preview").click();
  const expanded = page.getByRole("dialog", { name: "Expanded preview" });
  await expect(expanded).toContainText("Café Montréal & Co.");
  await expanded.getByLabel("Phone preview").click();
  await expanded.getByLabel("Close preview").click();
  await button("Share design").click();
  const dialog = page.getByRole("dialog", { name: "Share design" });
  await expect(dialog).toContainText("Home, Menu, Locations, About, Booking");
  await expect(dialog).toContainText("Café Montréal & Co.");
  const shareLink = await dialog.getByLabel("Design link").inputValue();
  const params = new URL(shareLink).searchParams;
  expect(Object.fromEntries(params)).toMatchObject({
    scene: "food",
    layout: "vista",
    palette: "ice",
    base: "#031234",
    accent: "#c71585",
    mask: "arch",
    photo: "hike",
    font: "serif",
    shape: "leaf",
    motion: "off",
    background: "particles",
    button: "glow",
    goal: "quote"
  });
  const brief = await dialog
    .getByRole("link", { name: "Save brief" })
    .getAttribute("href");
  expect(decodeURIComponent(brief!)).toContain(shareLink);

  await page.goto(shareLink);
  await expect(preview).toContainText("Café Montréal & Co.");
  await lab.getByRole("link", { name: "Start project" }).click();
  await page.waitForURL("**/start-project?**");
  const account = page.getByRole("link", { name: "Start in your workspace" }).first();
  await expect(account).toHaveAttribute("href", /scene/);
  const signUp = new URL((await account.getAttribute("href"))!, page.url());
  expect(signUp.searchParams.get("next")).toBe("/portal/requests/new?" + params);
  await page.getByRole("link", { name: "Submit a brief as a guest" }).first().click();
  const form = page.locator("#project-form");
  await expect(form.getByRole("link", { name: "Edit design" })).toHaveAttribute(
    "href",
    "/work?" + params
  );
  await form.getByText("Review settings and text").click();
  await expect(form).toContainText("Café Montréal & Co.");

  if (!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) {
    await page.route("**/api/leads", (route) =>
      route.fulfill({ json: { success: true } })
    );
    await form.locator('[name="name"]').fill("Example Client");
    await form.locator('[name="email"]').fill("client@example.com");
    await form.locator('[name="projectType"]').selectOption({ index: 1 });
    await form.locator('[name="budget"]').selectOption({ index: 1 });
    await form.locator('[name="message"]').fill("I need a site for my new restaurant.");
    const sent = page.waitForRequest("**/api/leads");
    await form.locator('[type="submit"]').click();
    expect((await sent).postDataJSON().lab).toBe(params.toString());
  }
});

test("work-lab can open old links and ignore invalid options", async ({ page }) => {
  await page.goto(
    "/work?scene=creative&palette=cyan&button=glow&background=grid&motion=calm&copy=bad&font=constructor"
  );
  const lab = page.getByRole("region", { name: "Design Lab" });
  const preview = lab.getByRole("region", { name: "Design preview" });
  await expect(preview).toContainText("MIRO");
  await lab.getByRole("button", { name: "Share design" }).click();
  const dialog = page.getByRole("dialog", { name: "Share design" });
  await expect(dialog).toContainText("Electric");
  await expect(dialog).toContainText("Archivo Black");
  await expect(dialog).toContainText("Pill · Glow");
  await expect(dialog).toContainText("Grid · Motion: Calm");
  await page.keyboard.press("Escape");
  await lab.getByRole("button", { name: "Reset design" }).click();
  await expect(lab.getByRole("link", { name: "Start project" })).toHaveAttribute(
    "href",
    /palette=tomato/
  );
});
