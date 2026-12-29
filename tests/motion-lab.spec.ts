import { expect, test, type Page } from "@playwright/test";

const scrollTo = (page: Page, top: number) => page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top);
const documentTop = (page: Page, id: string) => page.getByTestId(id).evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
const translateY = (page: Page, id: string) => page.getByTestId(id).evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m42);
const scaleX = (page: Page, id: string) => page.getByTestId(id).evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a);
const opacity = (page: Page, id: string) => page.getByTestId(id).evaluate((el) => Number(getComputedStyle(el).opacity));

test("scroll reveal, parallax, pin and Motion progress respond to scroll", async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  const response = await page.goto("/motion-lab");
  expect(response?.ok()).toBeTruthy();
  await expect(page.getByTestId("motion-lab")).toHaveAttribute("data-engine", "ready");
  await page.evaluate(() => document.fonts.ready);
  const vh = await page.evaluate(() => innerHeight);
  const revealTop = await documentTop(page, "reveal-section");
  await scrollTo(page, revealTop - vh * 0.9);
  await expect.poll(() => opacity(page, "reveal")).toBeLessThan(0.6);
  await scrollTo(page, revealTop - vh * 0.15);
  await expect.poll(() => opacity(page, "reveal")).toBeGreaterThan(0.95);
  await expect.poll(() => translateY(page, "reveal")).toBeCloseTo(0, 0);
  const parallaxTop = await documentTop(page, "parallax-section");
  await scrollTo(page, parallaxTop - vh * 0.8);
  await expect.poll(() => translateY(page, "parallax")).toBeLessThan(-5);
  await scrollTo(page, parallaxTop + vh * 0.7);
  await expect.poll(() => translateY(page, "parallax")).toBeGreaterThan(5);
  const pinTop = await documentTop(page, "pin");
  await scrollTo(page, pinTop + vh * 0.2);
  await expect.poll(async () => Math.abs(await page.getByTestId("pin").evaluate(el => el.getBoundingClientRect().top))).toBeLessThan(3);
  const before = await scaleX(page, "pin-track");
  await scrollTo(page, pinTop + vh * 0.65);
  await expect.poll(() => scaleX(page, "pin-track")).toBeGreaterThan(before + 0.2);
  await expect.poll(() => scaleX(page, "motion-progress")).toBeGreaterThan(0.25);
  await page.screenshot({ path: testInfo.outputPath("pinned.png"), animations: "allow" });
  await scrollTo(page, pinTop + vh * 1.1);
  await expect.poll(() => page.getByTestId("pin").evaluate(el => el.getBoundingClientRect().top)).toBeLessThan(-5);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBeTruthy();
  expect(errors).toEqual([]);
});

test("Lenis smooth navigation and frame timing", async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/motion-lab");
  await expect(page.getByTestId("motion-lab")).toHaveAttribute("data-engine", "ready");
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => {
    const frames: { t: number; y: number }[] = [];
    Object.defineProperty(window, "__motionFrames", { value: frames, configurable: true });
    const start = performance.now();
    const frame = (t: number) => {
      frames.push({ t, y: scrollY });
      if (t - start < 2200) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
  if (testInfo.project.name === "mobile-chromium") {
    await page.getByTestId("smooth-jump").tap();
  } else {
    await page.getByTestId("smooth-jump").click();
  }
  await expect(page.getByTestId("finish")).toBeFocused({ timeout: 6000 });
  await expect.poll(async () => Math.abs(await page.getByTestId("finish").evaluate(el => el.getBoundingClientRect().top))).toBeLessThan(5);
  const frames = await page.evaluate(() => (window as Window & { __motionFrames?: { t: number; y: number }[] }).__motionFrames ?? []);
  const moving = frames.flatMap((f, i) => i > 0 && Math.abs(f.y - frames[i - 1].y) > 0.5 ? [i] : []);
  const first = moving[0] ?? 1;
  const last = moving.at(-1) ?? 0;
  const intervals = frames.slice(first, last + 1).map((f, i) => f.t - frames[first + i - 1].t).filter(v => v > 0);
  const sorted = [...intervals].sort((a, b) => a - b);
  const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
  const metrics = { project: testInfo.project.name, movingFrames: moving.length, meanFrameMs: mean, estimatedFps: 1000 / mean, p95FrameMs: sorted[Math.max(0, Math.ceil(sorted.length * 0.95) - 1)], framesOver33ms: intervals.filter(v => v > 33.4).length };
  await testInfo.attach("motion-frame-timing", { body: JSON.stringify(metrics, null, 2), contentType: "application/json" });
  console.log("MOTION_METRICS", JSON.stringify(metrics));
  expect(moving.length).toBeGreaterThan(5);
  expect(Number.isFinite(mean)).toBeTruthy();
});

test("reduced motion disables pinning and restores static content", async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/motion-lab");
  await expect(page.getByTestId("motion-lab")).toHaveAttribute("data-engine", "reduced");
  expect(await opacity(page, "reveal")).toBe(1);
  expect(await translateY(page, "parallax")).toBe(0);
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
  await expect(page.getByTestId("motion-progress")).toBeHidden();
  await page.getByTestId("smooth-jump").click();
  await expect.poll(async () => Math.abs(await page.getByTestId("finish").evaluate(el => el.getBoundingClientRect().top))).toBeLessThan(5);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.getByTestId("motion-lab")).toHaveAttribute("data-engine", "ready");
  await expect(page.locator(".pin-spacer")).toHaveCount(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.getByTestId("motion-lab")).toHaveAttribute("data-engine", "reduced");
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath("reduced.png"), fullPage: true });
});

test("desktop wheel and spring interaction, or native mobile touch scroll", async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/motion-lab");
  await expect(page.getByTestId("motion-lab")).toHaveAttribute("data-engine", "ready");
  if (testInfo.project.name === "desktop-chromium") {
    await page.getByTestId("smooth-jump").hover();
    await expect.poll(() => scaleX(page, "smooth-jump")).toBeGreaterThan(1.02);
    await page.mouse.down();
    await expect.poll(() => scaleX(page, "smooth-jump")).toBeLessThan(0.99);
    // Release outside the link to avoid starting anchor navigation.
    await page.mouse.move(12, 12);
    await page.mouse.up();
    await page.mouse.wheel(0, 600);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(450);
  } else {
    const cdp = await page.context().newCDPSession(page);
    try {
      const vh = await page.evaluate(() => innerHeight);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 14, y: Math.round(vh * 0.8) }] });
      for (let i = 1; i <= 8; i++) {
        await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 14, y: Math.round(vh * (0.8 - i * 0.065)) }] });
      }
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(100);
    } finally {
      await cdp.detach();
    }
  }
});
