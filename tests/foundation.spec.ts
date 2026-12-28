import { expect, test } from "@playwright/test";

test("starter is responsive across representative widths", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-chromium", "Viewport matrix runs once");
  for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    const response = await page.goto("/");
    expect(response?.ok()).toBeTruthy();
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator("main")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `Overflow at ${width}px`).toBeLessThanOrEqual(width + 1);
    await page.screenshot({ path: testInfo.outputPath(`viewport-${width}.png`), fullPage: true, animations: "disabled" });
  }
});

test("theme tokens respond to system color and motion preferences", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/");
  const color = () => page.evaluate(() => {
    const probe = document.createElement("span");
    probe.style.color = "var(--ds-canvas)";
    document.body.append(probe);
    const value = getComputedStyle(probe).color;
    probe.remove();
    return value;
  });
  const motionMs = () => page.evaluate(() => {
    const value = getComputedStyle(document.documentElement).getPropertyValue("--ds-motion-fast").trim();
    const number = Number.parseFloat(value);
    if (!Number.isFinite(number)) return null;
    if (value.endsWith("ms")) return number;
    if (value.endsWith("s")) return number * 1000;
    return null;
  });
  await expect.poll(color).toBe("rgb(255, 255, 255)");
  await expect.poll(motionMs).toBe(0);
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "no-preference" });
  await expect.poll(color).toBe("rgb(10, 10, 10)");
  await expect.poll(motionMs).toBe(150);
});

test("starter has a heading and keyboard-accessible links", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByRole("main")).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toBeVisible();
  expect(await page.locator(":focus").evaluate((el) => el.tagName)).toBe("A");
});

test("record lab navigation timings and layout shift", async ({ page }, testInfo) => {
  await page.addInitScript(() => {
    const shifts: number[] = [];
    Object.defineProperty(window, "__qaLayoutShifts", { value: shifts });
    if (PerformanceObserver.supportedEntryTypes.includes("layout-shift")) {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const shift = entry as PerformanceEntry & { value: number; hadRecentInput: boolean };
          if (!shift.hadRecentInput) shifts.push(shift.value);
        }
      }).observe({ type: "layout-shift", buffered: true });
    }
  });
  const response = await page.goto("/", { waitUntil: "load" });
  expect(response?.ok()).toBeTruthy();
  await page.evaluate(() => document.fonts.ready);
  const metrics = await page.evaluate(async () => {
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming;
    const paints = performance.getEntriesByType("paint").map(({ name, startTime }) => ({ name, startTime }));
    const shifts = (window as Window & { __qaLayoutShifts?: number[] }).__qaLayoutShifts ?? [];
    return {
      viewport: { width: innerWidth, height: innerHeight },
      responseStartMs: nav.responseStart,
      domContentLoadedMs: nav.domContentLoadedEventEnd,
      loadMs: nav.loadEventEnd,
      paints,
      layoutShiftSum: shifts.reduce((sum, value) => sum + value, 0),
    };
  });
  await testInfo.attach("lab-metrics", { body: JSON.stringify(metrics, null, 2), contentType: "application/json" });
});
