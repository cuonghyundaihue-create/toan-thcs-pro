import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "screenshots", "v1.0.10");
fs.mkdirSync(OUT, { recursive: true });
const CHROME = process.env.CHROME_PATH || ["/opt/pw-browsers/chromium", "/usr/bin/google-chrome"].find((p) => fs.existsSync(p));
const PORT = 4189;
const BASE = "http://127.0.0.1:" + PORT;
const server = spawn("npx", ["vite", "preview", "--host", "127.0.0.1", "--port", String(PORT), "--strictPort"], {
  cwd: ROOT, stdio: "pipe", detached: true
});

let browser;
try {
  for (let i = 0; ; i++) {
    try { if ((await fetch(BASE)).ok) break; } catch {}
    if (i > 240) throw new Error("Preview server timed out");
    await new Promise((r) => setTimeout(r, 250));
  }
  browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--disable-gpu"] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });

  const shot = async (name, fullPage = false) => {
    await page.waitForTimeout(300);
    const r = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      katex: document.querySelectorAll(".katex-error").length
    }));
    assert.deepEqual(r, { overflow: false, katex: 0 }, "Lỗi giao diện: " + name);
    await page.screenshot({ path: path.join(OUT, name + ".png"), fullPage });
  };

  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Vào học ngay" }).click();
  await page.locator("aside nav").getByRole("button", { name: "Kho đề thi chọn lọc" }).click();
  await page.getByRole("heading", { name: "Kho đề thi chọn lọc" }).waitFor();
  await page.getByLabel("Khối lớp").selectOption("7");
  assert.equal(await page.getByTestId("exam-card").count(), 34);
  assert.match(await page.getByTestId("exam-card").first().innerText(), /Cuối kỳ 1/);
  await shot("01-grade7-exams");

  await page.getByRole("button", { name: "Xem tất cả đề Cuối kỳ 1 lớp 7" }).click();
  assert.equal(await page.getByLabel("Kỳ thi").inputValue(), "ck1");
  assert.equal(await page.getByTestId("exam-card").count(), 15);
  assert.equal(await page.getByTestId("exam-count").innerText(), "15/59 đề");
  await shot("02-grade7-final-semester1");
  await shot("03-grade7-final-semester1-all", true);

  const card = page.getByTestId("exam-card").filter({ has: page.getByRole("heading", { name: "Toán 7 — Cuối kỳ 1 — Đề 7", exact: true }) });
  await card.getByRole("button", { name: "Xem đề & lời giải" }).click();
  await page.getByRole("button", { name: "Hiện lời giải và barem" }).click();
  await shot("04-grade7-final-solutions");

  await page.getByRole("button", { name: "Về kho đề" }).click();
  await page.getByRole("button", { name: "Xem tất cả đề Cuối kỳ 1 lớp 7" }).click();
  await page.setViewportSize({ width: 1024, height: 680 });
  await shot("05-grade7-final-1024");
  await page.setViewportSize({ width: 390, height: 844 });
  await shot("06-grade7-final-mobile");

  console.log("PAGE_ERRORS:", errors.length, errors);
  assert.equal(errors.length, 0);
  console.log("V110_CAPTURE_OK");
} finally {
  if (browser) await browser.close();
  try { process.kill(-server.pid, "SIGTERM"); } catch { server.kill("SIGTERM"); }
}
