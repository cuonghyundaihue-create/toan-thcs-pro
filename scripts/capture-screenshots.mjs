import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { captureV108 } from "./capture-v108.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CHROME =
  process.env.CHROME_PATH ||
  ["/opt/pw-browsers/chromium", "/usr/bin/google-chrome"].find((p) => fs.existsSync(p));

// Dùng cổng 4179; nếu chương trình khác đang dùng cổng này thì chọn một cổng trống.
const PORT = await (async () => {
  const net = await import("node:net");
  const available = (port) => new Promise((resolve, reject) => {
    const s = net.createServer();
    s.once("error", (e) => e.code === "EADDRINUSE" ? resolve(0) : reject(e));
    s.listen(port, "127.0.0.1", () => {
      const chosen = s.address().port;
      s.close(() => resolve(chosen));
    });
  });
  return (await available(4179)) || (await available(0));
})();
const URL = `http://127.0.0.1:${PORT}`;
const OUT_DIR = path.join(ROOT, "screenshots");

fs.mkdirSync(OUT_DIR, { recursive: true });

const server = spawn("npx", ["vite", "preview", "--host", "127.0.0.1", "--port", String(PORT), "--strictPort"], {
  cwd: ROOT,
  stdio: "pipe",
  detached: true
});

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error("Preview server timed out");
}

try {
  await waitForServer(URL);
  const browser = await chromium.launch({
    executablePath: CHROME,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu"]
  });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = await context.newPage();

  const consoleErrors = [];
  page.on("pageerror", (err) => consoleErrors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text() + " " + (msg.location().url || ""));
  });

  await page.goto(URL, { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT_DIR, "01-login.png") });

  // Login with demo button
  await page.getByRole("button", { name: "Vào học ngay" }).click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT_DIR, "02-dashboard.png") });

  // Curriculum -> Open Chapter 1 lesson detail
  await page.getByRole("button", { name: "Lộ trình Lớp 6–9" }).click();
  await page.waitForTimeout(400);
  await page.getByRole("button", { name: "Học lý thuyết" }).first().click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(OUT_DIR, "03-curriculum.png") });

  // Practice -> Filter to Handwriting to show Canvas!
  await page.getByRole("button", { name: "Kho bài tập" }).click();
  await page.waitForTimeout(400);
  await page.locator("select").nth(3).selectOption("handwriting");
  await page.waitForTimeout(500);
  // Draw a small stroke on the canvas to verify drawing works
  const canvas = page.locator("canvas").first();
  const box = await canvas.boundingBox();
  if (box) {
    await page.mouse.move(box.x + 80, box.y + 80);
    await page.mouse.down();
    await page.mouse.move(box.x + 180, box.y + 120, { steps: 8 });
    await page.mouse.move(box.x + 260, box.y + 90, { steps: 8 });
    await page.mouse.up();
  }
  await page.waitForTimeout(300);
  // Test Progressive Hints Tier 1 click
  const hintBtn = page.getByRole("button", { name: "Mở Gợi ý Tầng 1" });
  if (await hintBtn.isVisible().catch(() => false)) {
    await hintBtn.click();
    await page.waitForTimeout(250);
  }
  await page.screenshot({ path: path.join(OUT_DIR, "04-practice-handwriting.png") });

  // Mistake Notebook (v1.0.1)
  await page.getByRole("button", { name: /Sổ tay câu sai/ }).click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(OUT_DIR, "09-mistake-notebook.png") });

  // Exam -> Start 15m exam to verify timer & navigator
  await page.getByRole("button", { name: "Kiểm tra & Viết tay" }).click();
  await page.waitForTimeout(400);
  await page.getByRole("button", { name: "Bắt đầu làm bài ngay" }).first().click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(OUT_DIR, "05-exam.png") });

  // Evaluation
  await page.getByRole("button", { name: "Đánh giá năng lực" }).click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(OUT_DIR, "06-evaluation.png") });

  // Leaderboard
  await page.getByRole("button", { name: "Bảng xếp hạng" }).click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(OUT_DIR, "07-leaderboard.png") });

  // Settings & Auto-update
  await page.getByRole("button", { name: "Cài đặt", exact: true }).click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(OUT_DIR, "08-settings-update.png") });

  await captureV108(page, path.join(OUT_DIR, "v1.0.8"));

  await browser.close();
  console.log("SCREENSHOTS_CAPTURED: 22");
  console.log("PAGE_ERRORS:", consoleErrors.length, consoleErrors);
  if (consoleErrors.length > 0) process.exitCode = 1;
} finally {
  try { process.kill(-server.pid, "SIGTERM"); } catch { server.kill("SIGTERM"); }
}
