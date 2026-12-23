import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium, webkit, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { preview } from "vite";

const out = "qa/results/check";
await mkdir(out, { recursive: true });
const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
const base = server.resolvedUrls.local[0];
const results = [];
async function run(engine, name, width, height, mode) {
  const errors = [];
  const browser = await engine.launch({
    args: engine === chromium ? ["--enable-unsafe-swiftshader"] : [],
  });
  try {
    const context = await browser.newContext({
      viewport: { width, height },
      hasTouch: width < 800,
      reducedMotion: mode === "reduce" ? "reduce" : "no-preference",
    });
    const page = await context.newPage();
    if (mode === "blocked")
      await page.addInitScript(() => {
        const get = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (type, ...args) {
          return type === "webgl2" ? null : get.call(this, type, ...args);
        };
      });
    page.on("console", (m) => {
      if (m.type() === "error" || /GL_INVALID/.test(m.text()))
        errors.push(m.text());
    });
    page.on("pageerror", (m) => errors.push(m.message));
    page.on("requestfailed", (r) => errors.push(r.url()));
    await page.goto(base, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      /Voglio\s*Bene/,
    );
    const canvas = page.locator("canvas");
    const controls = page.locator(".carousel-controls button");
    const caption = page.locator(".caption");
    async function checkView() {
      if (mode === "webgl") {
        await expect(page.locator(".food")).toHaveClass(/live/);
        expect(
          await canvas.evaluate((c) => c.getContext("webgl2").getError()),
        ).toBe(0);
        // Sample the composited pixels to catch fully transparent WebGL output.
        const screenshot = await page.locator(".stage").screenshot();
        const rgb = await page.evaluate(async (data) => {
          const img = new Image();
          img.src = "data:image/png;base64," + data;
          await img.decode();
          const ctx = document.createElement("canvas").getContext("2d");
          ctx.drawImage(img, 0, 0, 1, 1);
          return Array.from(ctx.getImageData(0, 0, 1, 1).data);
        }, screenshot.toString("base64"));
        assert.ok(rgb[2] < 193, "Dish appears blank " + rgb);
      } else if (mode !== "native") {
        await expect(page.locator(".food")).not.toHaveClass(/live/);
        await expect(page.locator(".food .visible")).toBeVisible();
      }
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
    await checkView();
    await page.screenshot({ path: out + "/" + name + ".png" });
    await page.keyboard.press(engine === webkit ? "Alt+Tab" : "Tab");
    await expect(page.locator(".skip")).toBeFocused();
    if (width < 741) {
      const toggle = page.locator(".toggle");
      await toggle.tap();
      await expect(page.locator("nav")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(toggle).toBeFocused();
      await expect(page.locator("nav")).toBeHidden();
      const box = await page.locator(".stage").boundingBox();
      await page.mouse.move(box.x + box.width * 0.7, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width * 0.2, box.y + box.height / 2);
      await page.mouse.up();
      await expect(caption).toHaveText("Carbonara");
      await controls.first().tap();
    }
    await controls.last().click();
    await expect(caption).toHaveText("Carbonara");
    await expect(page.locator(".categories [aria-pressed=true]")).toHaveText(
      "Pasta un risoto",
    );
    await checkView();
    await controls.last().press("ArrowRight");
    await expect(caption).toHaveText("Tiramisù");
    await checkView();
    await controls.first().press("ArrowLeft");
    await controls.evaluateAll((items) => {
      for (let i = 0; i < 11; i++) items[1].click();
    });
    await expect(caption).toHaveText("Margherita");
    await checkView();
    await page.locator(".language select").selectOption("en");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("header .button")).toHaveAttribute(
      "href",
      "https://voglio-bene.tablein.com/en#widget",
    );
    await page.locator(".hero-copy .button").click();
    await expect(page).toHaveURL(/#menu$/);
    for (const [i, title] of [
      "Vitello tonnato",
      "Margherita",
      "Spaghetti carbonara",
      "Tiramisù",
      "Rhubarb Negroni",
    ].entries()) {
      await page.locator(".categories button").nth(i).click();
      await expect(page.locator(".menu h3").first()).toContainText(title);
      const images = page.locator(".tasting img");
      await expect(images).toHaveCount(4);
      await images.evaluateAll((nodes) =>
        Promise.all(nodes.map((img) => img.decode())),
      );
    }
    await expect(page.locator('a[href*=".pdf"]')).toHaveCount(0);
    const expand = page.locator(".expand");
    const book = page.getByRole("dialog");
    await expand.click();
    await expect(book).toBeVisible();
    await expect(book.locator("li")).toHaveCount(269);
    await expect(book.locator("h3").first()).toHaveText("Aperitivo");
    await expect(book.locator(".book-close")).toBeFocused();
    for (const [i, count] of [269, 54, 55, 160].entries()) {
      await book.locator(".types button").nth(i).click();
      await expect(book.locator("li")).toHaveCount(count);
    }
    await book.locator("select").selectOption("bottle-red");
    await expect(book.locator("li")).toHaveCount(74);
    await book.getByRole("searchbox").fill("tignanello 2016");
    await expect(book.locator("li")).toHaveCount(1);
    await expect(book.locator("li")).toContainText("585 €");
    await book.getByRole("searchbox").fill("no-result-12345");
    await expect(book.locator(".empty")).toBeVisible();
    await book.locator(".empty button").click();
    await expect(book.locator("li")).toHaveCount(269);
    await book.getByRole("searchbox").fill("tiramisu");
    await expect(book.locator("li")).toHaveCount(1);
    await book.locator(".book-close").focus();
    await page.keyboard.press("Escape");
    await expect(book).toHaveCount(0);
    await expect(expand).toBeFocused();
    await page.locator(".language select").selectOption("ru");
    await expect(page.locator("html")).toHaveAttribute("lang", "ru");
    await expect(page).toHaveURL(/lang=ru/);
    await expect(page.locator("header .button")).toHaveAttribute(
      "href",
      "https://voglio-bene.tablein.com/en#widget",
    );
    await expand.click();
    await book.getByRole("searchbox").fill("креветки");
    expect(await book.locator("li").count()).toBeGreaterThan(1);
    await book.locator(".book-close").click();
    await expect(book).toHaveCount(0);
    await expect(page.locator(".story a")).toHaveAttribute(
      "href",
      /^mailto:info@voglio-bene.com\?subject=/,
    );
    await expect(page.locator(".credits strong")).toHaveText(
      "CRAFTED BY RVNGZD ©",
    );
    await page.locator(".credits a").click();
    await expect(page).toHaveURL(/#home$/);
    if (width < 741) {
      await page.locator(".toggle").tap();
      await page.locator("nav a").last().tap();
      await expect(page).toHaveURL(/#visit$/);
      await expect(page.locator("nav")).toBeHidden();
    }
    const issues = [];
    if (engine === chromium) {
      for (const code of ["en", "lv", "ru"]) {
        await page.locator(".language select").selectOption(code);
        await page.evaluate(() =>
          Promise.all(
            document
              .getAnimations()
              .map((anim) => anim.finished.catch(() => {})),
          ),
        );
        const axe = await new AxeBuilder({ page }).analyze();
        issues.push(
          ...axe.violations.map((v) => [
            code,
            v.id,
            v.nodes.map((n) => n.target),
          ]),
        );
      }
    }
    if (engine === chromium && (name === "desktop" || name === "phone")) {
      await expand.click();
      await page.evaluate(() =>
        Promise.all(
          document.getAnimations().map((anim) => anim.finished.catch(() => {})),
        ),
      );
      const report = await new AxeBuilder({ page }).analyze();
      issues.push(
        ...report.violations.map((v) => [
          "dialog",
          v.id,
          v.nodes.slice(0, 4).map((n) => n.target),
        ]),
      );
      await book.locator(".book-close").click();
    }
    if (mode === "webgl") {
      await page.evaluate(() =>
        window.scrollTo({ top: 0, behavior: "instant" }),
      );
      await page.emulateMedia({ reducedMotion: "reduce" });
      await expect(page.locator(".food")).not.toHaveClass(/live/);
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await checkView();
    }
    await page.goto(base + "?lang=ru#menu", { waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveAttribute("lang", "ru");
    await expect(page.locator(".menu h2")).toBeInViewport();
    const summary = { name, width, height, mode, errors, issues };
    results.push(summary);
    console.log(JSON.stringify(summary));
    assert.deepEqual(errors, []);
    assert.deepEqual(issues, []);
  } finally {
    await browser.close();
  }
}
try {
  await run(webkit, "webkit", 390, 844, "native");
  await run(chromium, "desktop", 1440, 900, "webgl");
  await run(chromium, "phone", 390, 844, "webgl");
  await run(chromium, "noWebGL", 1024, 768, "blocked");
  await run(chromium, "reduced", 320, 740, "reduce");
} finally {
  await writeFile(out + "/checks.json", JSON.stringify(results, null, 2));
  await server.close();
}
