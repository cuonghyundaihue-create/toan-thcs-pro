import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "screenshots", "v1.0.11");
fs.mkdirSync(OUT, { recursive: true });
const CHROME = process.env.CHROME_PATH || ["/opt/pw-browsers/chromium", "/usr/bin/google-chrome"].find((p) => fs.existsSync(p));
const PORT = 4189;
const BASE = "http://127.0.0.1:" + PORT;
const server = spawn("npx", ["vite", "preview", "--host", "127.0.0.1", "--port", String(PORT), "--strictPort"], {
  cwd: ROOT, stdio: "pipe", detached: true
});

let browser;
const layoutIssues = [];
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
  await page.locator("aside nav").getByRole("button", { name: "Lộ trình Lớp 6–9" }).click();
  await page.getByRole("button", { name: "Lớp 7", exact: true }).click();
  const expected = [4, 4, 4, 4, 5];
  for (let i = 0; i < 5; i++) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole("button", { name: "Học lý thuyết" }).nth(i).click();
    const heading = page.getByRole("heading", { name: "Ví dụ mẫu giải chi tiết từng bước" });
    await heading.waitFor();
    const section = heading.locator("..");
    const cards = section.locator(":scope > div > div");
    assert.equal(await cards.count(), expected[i]);
    for (const [label, width, height] of [["1440", 1440, 900], ["1024", 1024, 680], ["390", 390, 844]]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(200);
      const bad = await section.evaluate((el) => {
        const issues = [];
        for (const node of el.querySelectorAll("*")) {
          const r = node.getBoundingClientRect();
          const card = node.closest(".rounded-2xl");
          if (!card || card === node || node.closest(".katex-mathml") || node.parentElement?.closest("svg")) continue;
          const c = card.getBoundingClientRect();
          if (r.width > 0 && (r.right > c.right + 2 || r.left < c.left - 2)) {
            issues.push(node.tagName + "." + node.className + " | " + (node.textContent || "").slice(0, 80) + " | " + Math.round(r.left-c.left) + "," + Math.round(c.right-r.right));
          }
        }
        return [...new Set(issues)];
      });
      if (bad.length) console.log("OVERFLOW", i + 1, label, bad);
      if (bad.length) layoutIssues.push({ chapter: i + 1, label, bad });
      const r = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        katex: document.querySelectorAll(".katex-error").length
      }));
      assert.deepEqual(r, { overflow: false, katex: 0 }, "Lỗi giao diện chương " + (i + 1) + " " + label);
      if (label === "1440" || i === 0 || i === 4) {
        await section.screenshot({ path: path.join(OUT, "chapter-" + (i + 1) + "-" + label + ".png") });
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole("button", { name: /Quay lại danh sách/ }).click();
  }
  await page.getByRole("button", { name: "Cài đặt", exact: true }).click();
  await page.locator("button[aria-pressed]").filter({ hasText: /Cập nhật/ }).click();
  await page.getByText("v1.0.11 (28/12/2026):").waitFor({ timeout: 5000 });
  await shot("settings");
  console.log("PAGE_ERRORS:", errors.length, errors);
  assert.equal(errors.length, 0);
  assert.equal(layoutIssues.length, 0);
  console.log("V111_CAPTURE_OK");
} finally {
  if (browser) await browser.close();
  try { process.kill(-server.pid, "SIGTERM"); } catch { server.kill("SIGTERM"); }
}
