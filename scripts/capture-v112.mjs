import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "screenshots", "v1.0.12");
fs.mkdirSync(OUT, { recursive: true });
const CHROME = process.env.CHROME_PATH || ["/opt/pw-browsers/chromium", "/usr/bin/google-chrome"].find((p) => fs.existsSync(p));
const PORT = 4192;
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

  const sizes = [[1440, 900], [1024, 680], [390, 844]];
  const check = async (name, capture = true) => {
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(150);
      const r = await page.evaluate(() => {
        const root = document.querySelector('[data-testid="flashcards"]') || document.querySelector("main");
        const bad = [];
        for (const node of root.querySelectorAll("*")) {
          // Nét vẽ bên trong SVG của KaTeX bị cắt theo khung biểu thức; vẫn kiểm tra chính khung .katex.
          if (node.parentElement?.closest(".katex svg")) continue;
          // Vùng trang trí bị ẩn trong banner Tổng quan.
          if (!node.children.length && !node.textContent.trim() && getComputedStyle(node).position === "absolute" && node.parentElement && getComputedStyle(node.parentElement).overflow === "hidden") continue;
          if (node.closest(".katex-mathml") || node.closest("details:not([open]) > :not(summary)")) continue;
          const box = node.getBoundingClientRect();
          if (!box.width || !box.height) continue;
          if (box.right > window.innerWidth + 2 || box.left < -2) bad.push(node.tagName + ":" + (node.textContent || "").slice(0, 60));
          const parent = node.parentElement?.closest(".rounded-2xl, .rounded-3xl");
          if (parent && node.classList?.contains("katex")) {
            const p = parent.getBoundingClientRect();
            if (box.right > p.right + 2 || box.left < p.left - 2) bad.push("katex:" + (node.textContent || "").slice(0, 60));
          }
        }
        return {
          overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
          katex: document.querySelectorAll(".katex-error").length,
          bad: [...new Set(bad)]
        };
      });
      if (r.overflow || r.katex || r.bad.length) layoutIssues.push({ name, width, ...r });
      if (capture) await page.screenshot({ path: path.join(OUT, name + "-" + width + ".png"), fullPage: true });
    }
    await page.setViewportSize({ width: 1440, height: 900 });
  };

  await check("curriculum");
  await page.getByRole("button", { name: "Mở thẻ ghi nhớ" }).click();
  assert.equal(await page.getByLabel("Phạm vi ôn tập").inputValue(), "final1");
  assert.equal(await page.getByTestId("card-count-total").locator("div").first().innerText(), "22");
  await check("overview");

  await page.getByLabel("Phạm vi ôn tập").selectOption("g7-c5");
  await page.getByRole("button", { name: /^Ôn hôm nay/ }).click();
  assert.equal(await page.getByTestId("card-answer").count(), 0);
  assert.equal(await page.getByRole("button", { name: "Đã nhớ" }).count(), 0);
  await check("question");
  await page.getByRole("button", { name: "Xem đáp án" }).click();

  // Mô phỏng lỗi lưu: thẻ phải ở nguyên và cho phép thử lại.
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    window.__restoreStorage = () => { Storage.prototype.setItem = original; };
    Storage.prototype.setItem = function(key, value) {
      if (key === "toan_thcs_pro_db_v1") throw new Error("Lỗi lưu mô phỏng");
      return original.call(this, key, value);
    };
  });
  await page.getByRole("button", { name: "Chưa nhớ" }).click();
  await page.getByRole("alert").waitFor();
  assert.equal(await page.getByTestId("card-position").innerText(), "Thẻ 1 / 6");
  await page.evaluate(() => window.__restoreStorage());

  const first = await page.getByTestId("active-card").getAttribute("data-card-id");
  await page.getByRole("button", { name: "Chưa nhớ" }).click();
  await page.getByText("Thẻ 2 / 7").waitFor();
  await page.getByRole("button", { name: "Xem đáp án" }).click();
  await check("answer");
  for (let i = 0; i < 6; i++) {
    if (!(await page.getByTestId("card-answer").count())) await page.getByRole("button", { name: "Xem đáp án" }).click();
    if (i === 5) assert.equal(await page.getByTestId("active-card").getAttribute("data-card-id"), first);
    await page.getByRole("button", { name: i === 5 ? "Chưa nhớ" : "Đã nhớ" }).click();
    await page.waitForTimeout(80);
  }
  await page.getByTestId("flashcards-done").waitFor();
  assert.match(await page.getByTestId("flashcards-done").innerText(), /6 thẻ khác nhau: 5 thẻ đã nhớ và 1 thẻ chưa nhớ/);
  await check("done");

  await page.reload({ waitUntil: "networkidle" });
  if (await page.getByRole("button", { name: "Vào học ngay" }).isVisible().catch(() => false)) {
    await page.getByRole("button", { name: "Vào học ngay" }).click();
  }
  await page.getByRole("button", { name: /Thẻ ghi nhớ công thức lớp/ }).click();
  assert.equal(await page.getByRole("heading", { name: "Thẻ ghi nhớ Lớp 8" }).count(), 1);

  // Duyệt toàn bộ thẻ của 4 lớp để kiểm tra công thức và bố cục.
  let visited = 0;
  for (const grade of [7, 6, 8, 9]) {
    await page.getByRole("button", { name: "Lớp " + grade, exact: true }).click();
    await page.getByLabel("Phạm vi ôn tập").selectOption("all");
    await page.getByLabel("Số thẻ mỗi lượt").selectOption("0");
    await page.getByRole("button", { name: /^Ôn lại từ đầu/ }).click();
    while (await page.getByTestId("active-card").count()) {
      const id = await page.getByTestId("active-card").getAttribute("data-card-id");
      await page.getByRole("button", { name: "Xem đáp án" }).click();
      await page.setViewportSize({ width: 390, height: 844 });
      const bad = await page.getByTestId("active-card").evaluate((el) => {
        const c = el.getBoundingClientRect();
        return [...el.querySelectorAll(".katex")].filter((k) => {
          const r = k.getBoundingClientRect();
          return r.right > c.right + 1 || r.left < c.left - 1;
        }).map((k) => k.textContent);
      });
      if (bad.length) layoutIssues.push({ id, width: 390, bad });
      assert.equal(await page.locator(".katex-error").count(), 0);
      if (id === "fc-g7-c5-centers" || id === "fc-g9-c1-formula-0" || id === "fc-g9-c3-formula-0") {
        await check(id.replace("fc-", ""), true);
      }
      visited++;
      const forgotten = id === first;
      await page.getByRole("button", { name: forgotten ? "Chưa nhớ" : "Đã nhớ", exact: true }).click();
      await page.waitForTimeout(30);
    }
    await page.getByRole("button", { name: "Về danh sách thẻ" }).click();
  }
  assert.equal(visited, 64);
  await page.getByRole("button", { name: "Lớp 7", exact: true }).click();
  await page.getByRole("button", { name: /^Chỉ thẻ chưa nhớ/ }).click();
  assert.equal(await page.getByTestId("active-card").getAttribute("data-card-id"), first);
  await page.getByRole("button", { name: "Xem bài học chương này" }).click();
  await page.getByRole("button", { name: "Thẻ ghi nhớ chương này" }).click();
  assert.equal(await page.getByLabel("Phạm vi ôn tập").inputValue(), "g7-c5");
  await page.getByRole("button", { name: /^Ôn lại từ đầu/ }).click();
  await page.getByRole("button", { name: "Luyện tập chương này" }).click();
  await page.locator("aside nav").getByRole("button", { name: "Tổng quan" }).click();
  await check("dashboard");

  await page.getByRole("button", { name: "Cài đặt", exact: true }).click();
  await page.locator("button[aria-pressed]").filter({ hasText: /Cập nhật/ }).click();
  await page.getByText("v1.0.12 (29/12/2026):").waitFor({ timeout: 5000 });
  await shot("settings");
  console.log("VISITED:", visited);
  console.log("LAYOUT_ISSUES:", JSON.stringify(layoutIssues));
  console.log("PAGE_ERRORS:", errors.length, errors);
  assert.equal(errors.length, 0);
  assert.equal(layoutIssues.length, 0);
  console.log("V112_CAPTURE_OK");
} finally {
  if (browser) await browser.close();
  try { process.kill(-server.pid, "SIGTERM"); } catch { server.kill("SIGTERM"); }
}
