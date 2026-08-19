import { chromium } from "playwright-core";

const url = process.env.GLEAMKIT_URL || "http://127.0.0.1:4179/";
const browser = await chromium.launch({
  executablePath: "/opt/google/chrome/chrome",
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.goto(url, { waitUntil: "networkidle" });
await page.waitForTimeout(1800);
const canvas = await page.locator("canvas.shot-canvas").count();
const credit = await page.locator(".byline a").getAttribute("href");
console.log(JSON.stringify({ canvas, credit, errors }, null, 2));
if (!canvas || credit !== "https://x.com/AsherWeisberger" || errors.length) process.exit(1);
await browser.close();
