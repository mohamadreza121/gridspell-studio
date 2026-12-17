import { expect, test } from "@playwright/test";

test("work-lab edits, restores and passes the same design into the brief", async ({
  page
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/work");
  const lab = page.getByRole("region", { name: "Design Lab" });
  const button = (name: string) => lab.getByRole("button", { name, exact: true });
  const preview = lab.getByRole("region", { name: "Design preview" });
  await expect(
    button((page.viewportSize()?.width ?? 0) < 1100 ? "Phone preview" : "Desktop preview")
  ).toHaveAttribute("aria-pressed", "true");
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
  await expect(lab.locator("#design-tools [data-colors] button")).toHaveCount(24);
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
  await preview.locator('[data-part="headline"]').press("Shift+ArrowDown");
  await button("Colors").click();
  await button("Elements").click();
  await lab.getByLabel("Text hex", { exact: true }).fill("#602569");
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
  expect(params.get("phone") || params.get("desktop")).toContain("headline.");
  expect(params.get("paint")).toContain("headline.602569");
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

test("work-lab drags individual layers, preserves clicks and restores both devices", async ({
  page,
  hasTouch
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/work");
  const lab = page.locator("#lab");
  const canvas = lab.getByRole("region", { name: "Design preview" });
  const layer = (name: string) => canvas.locator(`[data-part="${name}"]`);
  const button = (name: string) => lab.getByRole("button", { name, exact: true });
  const device = (page.viewportSize()?.width ?? 0) < 1100 ? "phone" : "desktop";
  await expect(
    button(device === "phone" ? "Phone preview" : "Desktop preview")
  ).toHaveAttribute("aria-pressed", "true");
  // Device changes resize the preview. Allow its ResizeObserver to fit the title first.
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise<void>((done) =>
      requestAnimationFrame(() => requestAnimationFrame(() => done()))
    );
  });
  const session = hasTouch ? await page.context().newCDPSession(page) : null;

  async function drag(key: string, dx: number, dy: number) {
    const box = (await layer(key).boundingBox())!;
    const x = box.x + box.width / 2,
      y = box.y + box.height / 2;
    if (session) {
      await session.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [{ x, y }]
      });
      await session.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x: x + dx, y: y + dy }]
      });
      await session.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: []
      });
    } else {
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + dx, y + dy, { steps: 5 });
      await page.mouse.up();
    }
    await expect
      .poll(() => new URL(page.url()).searchParams.get(device))
      .toContain(key + ".");
    return box;
  }

  const headlineTop = async () =>
    (await layer("headline").boundingBox())!.y - (await canvas.boundingBox())!.y;
  const originalTop = await headlineTop();
  const start = await drag("headline", 0, 65);
  const moved = (await layer("headline").boundingBox())!;
  expect(moved.y - start.y).toBeCloseTo(65, 0);
  await expect(button("Designs")).toHaveAttribute("aria-pressed", "true");
  await button("Undo").click();
  await expect.poll(headlineTop).toBeCloseTo(originalTop, 0);
  await button("Redo").click();
  await expect.poll(headlineTop).toBeCloseTo(originalTop + 65, 0);
  await drag("brand", 15, 22);
  await drag("pages", -24, 16);
  await drag("body", 0, -20);
  await drag("action", 22, 0);
  await drag("detail", 0, -26);
  const saved = new URL(page.url()).searchParams.get(device);
  await button(device === "phone" ? "Desktop preview" : "Phone preview").click();
  await layer("headline").press("Shift+ArrowDown");
  const other = device === "phone" ? "desktop" : "phone";
  await expect
    .poll(() => new URL(page.url()).searchParams.get(other))
    .toContain("headline.");
  expect(new URL(page.url()).searchParams.get(device)).toBe(saved);
  await page.reload();
  await expect.poll(headlineTop).toBeCloseTo(originalTop + 65, 0);
  await button("Layout").click();
  await button("Reset position").click();
  await expect.poll(headlineTop).toBeCloseTo(originalTop, 0);
  await button("Designs").click();
  await layer("headline").click();
  await expect(lab.getByLabel("Headline", { exact: true })).toBeVisible();
});

test("work-lab saves per-element colors, gradients, and photo tint", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/work");
  const lab = page.locator("#lab");
  const button = (name: string) => lab.getByRole("button", { name, exact: true });
  const layer = (name: string) =>
    lab.locator(`[aria-label="Design preview"] [data-part="${name}"]`);
  await expect(
    button((page.viewportSize()?.width ?? 0) < 1100 ? "Phone preview" : "Desktop preview")
  ).toHaveAttribute("aria-pressed", "true");
  await button("Colors").click();
  await expect(button("Colors")).toHaveAttribute("aria-pressed", "true");
  await layer("headline").click();
  await lab.getByLabel("Text hex", { exact: true }).fill("#badfff");
  await lab.getByLabel("Gradient text").check();
  await lab.getByLabel("End color hex").fill("ff6099");
  await lab.getByLabel("Angle", { exact: true }).press("Home");
  await lab.getByLabel("Angle", { exact: true }).blur();
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await layer("pages").click();
  await button("Apply #badfff to navigation links").click();
  await expect(layer("pages")).toHaveCSS("color", "rgb(186, 223, 255)");
  await lab.getByLabel("Links hex").fill("#ff77aa");
  await lab.getByLabel("Fill hex", { exact: true }).fill("#290921");
  await lab.getByLabel("Fill opacity", { exact: true }).press("End");
  await button("Photo").click();
  await lab.getByLabel("Tint hex").fill("#114455");
  await button("Share design").click();
  const dialog = page.getByRole("dialog", { name: "Share design" });
  await expect(dialog).toContainText("Headline gradient end: #ff6099");
  await expect(dialog).toContainText("Photo tint strength: 35%");
  const shared = await dialog.getByLabel("Design link").inputValue();
  await page.goto(shared);
  await expect(layer("pages")).toHaveCSS("color", "rgb(255, 119, 170)");
  await expect(layer("headline")).toHaveCSS(
    "background-image",
    /linear-gradient.*186, 223, 255.*255, 96, 153/
  );
  await expect(
    button((page.viewportSize()?.width ?? 0) < 1100 ? "Phone preview" : "Desktop preview")
  ).toHaveAttribute("aria-pressed", "true");
  await button("Colors").click();
  await expect(button("Colors")).toHaveAttribute("aria-pressed", "true");
  await layer("headline").click();
  await button("Reset headline colors").click();
  await expect(layer("headline")).toHaveCSS("background-image", "none");
  await expect(layer("pages")).toHaveCSS("color", "rgb(255, 119, 170)");
});

test("work-lab text and controls stay reachable in every layout", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/work");
  const lab = page.locator("#lab");
  const device = (page.viewportSize()?.width ?? 0) < 1100 ? "Phone" : "Desktop";
  await expect(
    lab.getByRole("button", { name: device + " preview", exact: true })
  ).toHaveAttribute("aria-pressed", "true");
  await lab.getByRole("button", { name: "Layout", exact: true }).click();
  const layouts = lab.locator("#design-tools button[aria-pressed]");
  await expect(layouts).toHaveCount(12);
  const preview = lab.locator('[aria-label="Design preview"] [data-layout]');
  for (const layout of await layouts.all()) {
    await layout.click();
    await preview.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" })
    );
    await expect
      .poll(() =>
        preview.evaluate((el) => {
          const missed: string[] = [];
          for (const part of el.querySelectorAll<HTMLElement>("[data-part]")) {
            if (!part.offsetWidth) continue;
            const r = part.getBoundingClientRect();
            const hit = document.elementFromPoint(
              r.left + r.width / 2,
              r.top + r.height / 2
            );
            if (hit?.closest("[data-part]") !== part)
              missed.push(el.getAttribute("data-layout") + " " + part.dataset.part);
          }
          return missed;
        })
      )
      .toEqual([]);
  }
});

test("work-lab adjusts text per element and device, including shared designs", async ({
  page
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/work?scene=launch");
  const lab = page.locator("#lab");
  const button = (name: string) => lab.getByRole("button", { name, exact: true });
  const preview = lab.getByRole("region", { name: "Design preview" });
  const part = (key: string) => preview.locator(`[data-part="${key}"]`);
  const px = (key: string) =>
    part(key).evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  const phone = (page.viewportSize()?.width ?? 0) < 1100;
  await expect(part("headline")).toContainText(/nightshift/i);
  await expect(button(phone ? "Phone preview" : "Desktop preview")).toHaveAttribute(
    "aria-pressed",
    "true"
  );
  await button("Type").click();
  const slider = lab.getByRole("slider", { name: "Text size" });
  await page.evaluate(() => document.fonts.ready);
  const start = await px("headline");
  await button("Decrease text size").click();
  await expect.poll(() => px("headline")).toBeLessThan(start);
  await slider.press("Home");
  await expect.poll(() => px("headline")).toBeCloseTo(start * 0.5, 0);
  await button("Undo").click();
  await expect(slider).toHaveValue("95");
  await button("Redo").click();
  await expect(slider).toHaveValue("50");
  await part("body").click();
  await expect(lab.getByLabel("Text element")).toHaveValue("body");
  const body = await px("body");
  await button("Increase text size").click();
  await expect.poll(() => px("body")).toBeGreaterThan(body);
  await button(phone ? "Desktop preview" : "Phone preview").click();
  await expect(slider).toHaveValue("100");
  await button("Share design").click();
  const dialog = page.getByRole("dialog", { name: "Share design" });
  await expect(dialog).toContainText("Headline size: 50%");
  const url = await dialog.getByLabel("Design link").inputValue();
  await page.goto(url);
  await expect(part("headline")).toContainText(/nightshift/i);
  await expect.poll(() => px("headline")).toBeCloseTo(start * 0.5, 0);
  await button("Type").click();
  await button("Reset text size").click();
  await expect(slider).toHaveValue("100");
  await expect.poll(() => px("headline")).toBeCloseTo(start, 0);
});
