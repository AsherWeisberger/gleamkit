import { chromium } from "playwright-core";
import { mkdir, copyFile } from "node:fs/promises";

const browser = await chromium.launch({
  executablePath: "/opt/google/chrome/chrome",
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none"],
});

async function shot(url, path, size) {
  const ctx = await browser.newContext({
    viewport: size,
    deviceScaleFactor: 2,
    isMobile: size.width <= 400,
    hasTouch: size.width <= 400,
  });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready).catch(() => {});
  await page.waitForTimeout(1600);
  await page.screenshot({ path, fullPage: false });
  await ctx.close();
  console.log("wrote", path);
}

const base = process.env.GLEAMKIT_URL || "http://127.0.0.1:4179";
await mkdir("/workspace/custom-apps/daily", { recursive: true });
await mkdir("/workspace/uploads", { recursive: true });
await shot(base + "/", "/workspace/gleamkit/proof-desktop.png", { width: 1440, height: 900 });
await shot(base + "/", "/workspace/gleamkit/proof-phone.png", { width: 390, height: 844 });
await copyFile("/workspace/gleamkit/proof-desktop.png", "/workspace/uploads/gleamkit-desktop.png");
await copyFile("/workspace/gleamkit/proof-phone.png", "/workspace/uploads/gleamkit-phone.png");
await browser.close();
