import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "screenshots", "v1.0.9");
fs.mkdirSync(OUT, { recursive: true });
const CHROME = process.env.CHROME_PATH || ["/opt/pw-browsers/chromium", "/usr/bin/google-chrome"].find((p) => fs.existsSync(p));
const PORT = 4189;
const BASE = "http://127.0.0.1:" + PORT;
const exams = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/paperExams.json"), "utf8"));
const exam = exams.find((e) => e.id === "de-g8-gk1");

const server = spawn("npx", ["vite", "preview", "--host", "127.0.0.1", "--port", String(PORT), "--strictPort"], {
  cwd: ROOT, stdio: "pipe", detached: true
});

let browser;
try {
  for (let i = 0; ; i++) {
    try { if ((await fetch(BASE)).ok) break; } catch {}
    if (i > 60) throw new Error("Preview server timed out");
    await new Promise((r) => setTimeout(r, 250));
  }
  browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--disable-gpu"] });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("dialog", (d) => d.accept());

  await page.addInitScript(() => {
    window.__prints = 0;
    window.print = () => { window.__prints++; };
    window.__streams = [];
    if (navigator.mediaDevices) {
      navigator.mediaDevices.getUserMedia = async () => {
        const c = document.createElement("canvas");
        c.width = 960; c.height = 720;
        const x = c.getContext("2d");
        const draw = () => {
          x.fillStyle = "#fffdf5"; x.fillRect(0, 0, 960, 720);
          x.strokeStyle = "#dbeafe";
          for (let y = 60; y < 720; y += 40) { x.beginPath(); x.moveTo(0, y); x.lineTo(960, y); x.stroke(); }
          x.fillStyle = "#1e3a8a"; x.font = "italic 36px serif";
          x.fillText("Câu 5. Chia đa thức:", 70, 140);
          x.fillText("A = (2x - 3)(x² + 1) - 3", 70, 220);
          x.fillText("2x - 3 ∈ {1; -1; 3; -3}", 70, 300);
          x.fillText("x ∈ {0; 1; 2; 3}", 70, 380);
        };
        draw();
        const stream = c.captureStream(10);
        const timer = setInterval(draw, 100);
        stream.getTracks()[0].addEventListener("ended", () => clearInterval(timer));
        window.__streams.push(stream);
        return stream;
      };
    }
  });

  const nav = page.locator("aside nav");
  const shot = async (name) => {
    await page.waitForTimeout(300);
    const r = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      katex: document.querySelectorAll(".katex-error").length
    }));
    assert.deepEqual(r, { overflow: false, katex: 0 }, "Lỗi giao diện: " + name);
    await page.screenshot({ path: path.join(OUT, name + ".png") });
  };
  const top = () => page.evaluate(() => window.scrollTo(0, 0));

  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Vào học ngay" }).click();
  await nav.getByRole("button", { name: "Kho đề thi chọn lọc" }).click();
  await page.getByRole("heading", { name: "Kho đề thi chọn lọc" }).waitFor();
  assert.equal(await page.getByTestId("exam-card").count(), 8);
  await shot("01-exam-library");

  await page.getByRole("button", { name: "Xem tất cả" }).click();
  assert.equal(await page.getByTestId("exam-card").count(), exams.length);
  await page.getByLabel("Khối lớp").selectOption("9");
  await page.getByLabel("Kỳ thi").selectOption("chuyen");
  assert.equal(await page.getByTestId("exam-card").count(), 1);
  await page.getByLabel("Trường", { exact: true }).selectOption("THPT Chuyên Trần Đại Nghĩa");
  await page.getByLabel("Mức độ chọn lọc").selectOption("specialized");
  assert.equal(await page.getByTestId("exam-card").count(), 1);
  await page.getByRole("button", { name: "Xem tất cả" }).click();
  await page.getByLabel("Khối lớp").selectOption("8");

  const card = page.getByTestId("exam-card").filter({ has: page.getByRole("heading", { name: exam.title, exact: true }) });
  await card.getByRole("button", { name: "Xem đề & lời giải" }).click();
  await page.getByRole("button", { name: "Hiện lời giải và barem" }).click();
  await shot("02-exam-solutions");
  await page.getByLabel("In kèm lời giải và barem").check();
  await page.pdf({ path: path.join(OUT, "03-exam-with-solutions.pdf"), format: "A4", printBackground: true, preferCSSPageSize: true });

  await page.getByRole("button", { name: "Làm bài ra giấy & Nộp ảnh chấm điểm" }).click();
  await page.getByRole("timer").waitFor();
  await page.getByRole("button", { name: "In đề" }).click();
  await page.waitForFunction(() => window.__prints === 1);
  await page.pdf({ path: path.join(OUT, "05-exam-print.pdf"), format: "A4", printBackground: true, preferCSSPageSize: true });
  await page.getByRole("button", { name: "Tạm dừng" }).click();
  const paused = await page.getByRole("timer").innerText();
  await page.waitForTimeout(1100);
  assert.equal(await page.getByRole("timer").innerText(), paused);
  await page.getByRole("button", { name: "Tiếp tục", exact: true }).click();
  await shot("04-paper-exam");
  await page.getByRole("button", { name: "Nộp ảnh bài làm" }).click();

  const make = async (lines, type) => {
    const b64 = await page.evaluate(({ lines, type }) => {
      const c = document.createElement("canvas");
      c.width = 900; c.height = 1160;
      const x = c.getContext("2d");
      x.fillStyle = "#fffef8"; x.fillRect(0, 0, c.width, c.height);
      x.strokeStyle = "#dbeafe"; x.lineWidth = 1;
      for (let y = 90; y < c.height; y += 52) { x.beginPath(); x.moveTo(0, y); x.lineTo(c.width, y); x.stroke(); }
      x.strokeStyle = "#fecaca"; x.beginPath(); x.moveTo(90, 0); x.lineTo(90, c.height); x.stroke();
      x.fillStyle = "#1e3a8a";
      lines.forEach((l, i) => {
        x.font = (i === 0 ? "bold " : "") + "italic 30px 'Patrick Hand', 'Segoe Print', cursive, serif";
        x.fillText(l, 115, 132 + i * 52);
      });
      return c.toDataURL(type).split(",")[1];
    }, { lines, type });
    return Buffer.from(b64, "base64");
  };

  const p1 = await make([
    "Bài làm — Toán 8", "",
    "Câu 1.",
    "P = (3x²y + 2x²y) + (-5xy² + 7xy²) - 4x³",
    "P = 5x²y + 2xy² - 4x³",
    "Mỗi hạng tử có bậc 3.",
    "Vậy đa thức P có bậc 3.", "",
    "Câu 2.",
    "Q = x(x² - 4x + 4) - xy²",
    "Q = x(x - 2)² - xy²",
    "Q = x(x - 2 - y)(x - 2 + y)"
  ], "image/png");
  const p2 = await make([
    "Câu 3.",
    "4x² - 4x + 1 - (4x² - 9) = 16",
    "-4x + 10 = 16",
    "-4x = 6",
    "x = -3/2", "",
    "Câu 4.",
    "M = x³ - 8 - (x³ - 9x) - 9x",
    "M = -8"
  ], "image/jpeg");
  const p3 = await make(["Trang nháp", "Ghi chú thêm"], "image/webp");

  // Kéo-thả ảnh đầu tiên.
  await page.getByTestId("paper-dropzone").evaluate((el, b64) => {
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const dt = new DataTransfer();
    dt.items.add(new File([bytes], "trang-1.png", { type: "image/png" }));
    el.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: dt }));
  }, p1.toString("base64"));
  await page.waitForFunction(() => document.querySelectorAll('[data-testid="paper-page"]').length === 1);

  await page.getByLabel("Chọn ảnh bài làm").setInputFiles([
    { name: "trang-3.webp", mimeType: "image/webp", buffer: p3 },
    { name: "trang-2.jpg", mimeType: "image/jpeg", buffer: p2 }
  ]);
  await page.waitForFunction(() => document.querySelectorAll('[data-testid="paper-page"]').length === 3);
  await page.getByRole("button", { name: "Đưa trang 3 lên" }).click();
  await page.getByRole("button", { name: "Xoay trang 3" }).click();
  await page.waitForTimeout(300);
  await page.getByRole("button", { name: "Xóa trang 3" }).click();
  assert.equal(await page.getByTestId("paper-page").count(), 2);

  await page.getByRole("button", { name: "Chụp bằng camera" }).click();
  await page.waitForFunction(() => {
    const v = document.querySelector("video");
    return v && v.videoWidth > 0;
  });
  await page.getByRole("button", { name: "Chụp trang 3" }).click();
  await page.getByRole("button", { name: "Chụp trang 4" }).click();
  assert.equal(await page.getByTestId("paper-page").count(), 4);
  await shot("06-camera-capture");
  await page.getByRole("button", { name: "Chụp xong" }).click();
  assert.equal(await page.evaluate(() => window.__streams.every((s) => s.getTracks().every((t) => t.readyState === "ended"))), true);
  await page.getByRole("button", { name: "Xóa trang 4" }).click();

  await page.getByLabel("Chọn ảnh bài làm").setInputFiles({ name: "sai.txt", mimeType: "text/plain", buffer: Buffer.from("x") });
  await page.getByRole("alert").waitFor();
  assert.equal(await page.getByTestId("paper-page").count(), 3);
  await shot("07-upload-pages");

  // Mở lại ứng dụng phải khôi phục được bài đang làm.
  await page.waitForTimeout(500);
  await page.reload({ waitUntil: "networkidle" });
  if (await page.getByRole("button", { name: "Vào học ngay" }).isVisible().catch(() => false)) {
    await page.getByRole("button", { name: "Vào học ngay" }).click();
  }
  await nav.getByRole("button", { name: "Kho đề thi chọn lọc" }).click();
  await page.waitForFunction(() => document.querySelectorAll('[data-testid="paper-page"]').length === 3);

  await page.getByRole("button", { name: "Tiếp tục chấm điểm" }).click();
  const viewer = page.getByTestId("paper-viewer");
  await viewer.getByRole("button", { name: "Phóng to ảnh" }).click();
  assert.match(await viewer.innerText(), /125%/);
  await viewer.getByRole("button", { name: "Trang sau" }).click();
  assert.match(await viewer.innerText(), /Trang 2\/3/);
  await viewer.getByRole("button", { name: "Trang trước" }).click();
  await viewer.getByRole("button", { name: "Thu nhỏ ảnh" }).click();

  // Chưa xác nhận thì không cho lưu.
  await page.getByRole("button", { name: "Lưu kết quả vào lịch sử" }).click();
  await page.getByRole("alert").waitFor();

  for (let i = 0; i < 5; i++) {
    const boxes = page.locator("fieldset input[type=checkbox]");
    const n = await boxes.count();
    const take = i < 3 ? n : i === 3 ? 2 : n;
    for (let j = 0; j < take; j++) await boxes.nth(j).check();
    if (i === 3) {
      await page.getByLabel("Nhận xét câu 4").fill("Đã thay đúng vào biểu thức nhưng cần thu gọn tiếp để ra kết quả.");
      await top();
      await page.getByRole("heading", { name: "Chấm bài thi" }).scrollIntoViewIfNeeded();
      await page.evaluate(() => window.scrollBy(0, 300));
      await shot("08-offline-grading");
    }
    await page.getByRole("button", { name: i < 4 ? "Xác nhận & câu tiếp theo" : "Xác nhận câu này" }).click();
  }
  const expected = exam.questions.reduce((n, q, i) => n + (i === 3 ? q.rubric[0].points + q.rubric[1].points : q.points), 0);
  const expectedText = String(expected).replace(".", ",") + "/10";
  assert.equal(await page.getByTestId("grading-total").innerText(), expectedText);
  assert.equal(await page.getByRole("alert").count(), 0);
  await page.getByLabel("Nhận xét chung").fill("Trình bày rõ ràng. Cần kiểm tra lại các bước thu gọn ở câu 4.");

  await page.setViewportSize({ width: 1024, height: 680 });
  await top();
  await shot("09-grading-1024");
  await page.setViewportSize({ width: 390, height: 844 });
  await top();
  await shot("10-grading-mobile");
  await page.setViewportSize({ width: 1440, height: 900 });

  await page.getByRole("button", { name: "Lưu kết quả vào lịch sử" }).click();
  await page.getByTestId("paper-result").waitFor();
  assert.equal((await page.getByTestId("saved-score").innerText()).replace(/\s/g, "").startsWith(expectedText), true);
  await top();
  await shot("11-saved-result");

  await page.getByRole("button", { name: "Lịch sử thi", exact: true }).click();
  assert.equal(await page.getByTestId("paper-history-item").count(), 1);
  await shot("12-exam-history");

  await nav.getByRole("button", { name: /Sổ tay câu sai/ }).click();
  const mistake = page.locator("details").filter({ hasText: "Bài thi trên giấy:" }).first();
  await mistake.locator("summary").click();
  await mistake.scrollIntoViewIfNeeded();
  await shot("13-mistake-notebook");

  await nav.getByRole("button", { name: "Báo cáo phụ huynh" }).click();
  const report = page.getByTestId("paper-report");
  await report.locator("summary").first().click();
  await report.scrollIntoViewIfNeeded();
  await shot("14-parent-report");

  // Chấm AI với phản hồi giả lập, không dùng khóa thật.
  let aiCalls = 0;
  await page.route("https://api.openai.com/v1/chat/completions", async (route) => {
    aiCalls++;
    const result = {
      comment: "Học sinh làm tốt phần lớn bài thi.",
      questions: exam.questions.map((q, i) => ({
        id: q.id,
        awarded: i === 4 ? q.rubric.slice(0, 2).map((c) => c.id) : q.rubric.map((c) => c.id),
        transcription: i === 4 ? "A = (2x - 3)(x² + 1) - 3" : "Bài làm đúng.",
        errorStep: i === 4 ? "Chưa xét đủ các ước của -3." : "",
        comment: i === 4 ? "Liệt kê cả bốn trường hợp rồi kiểm tra." : "Trình bày đầy đủ."
      }))
    };
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      headers: { "Access-Control-Allow-Origin": "*" },
      body: JSON.stringify({ choices: [{ message: { content: JSON.stringify(result) } }] })
    });
  });

  await nav.getByRole("button", { name: "Kho đề thi chọn lọc" }).click();
  await card.getByRole("button", { name: "Làm bài ra giấy & Nộp ảnh chấm điểm" }).click();
  await page.getByRole("button", { name: "Nộp ảnh bài làm" }).click();
  await page.getByLabel("Chọn ảnh bài làm").setInputFiles({ name: "trang-1.png", mimeType: "image/png", buffer: p1 });
  await page.waitForFunction(() => document.querySelectorAll('[data-testid="paper-page"]').length === 1);
  await page.getByRole("button", { name: "Tiếp tục chấm điểm" }).click();
  await page.getByRole("button", { name: /AI Vision chấm tự động/ }).click();
  await page.getByLabel("Chọn dịch vụ AI").selectOption("openai");
  await page.getByLabel("API Key", { exact: true }).fill("test-key-not-real");
  await page.getByRole("button", { name: "Lưu cấu hình AI" }).click();
  await page.getByRole("button", { name: "Chấm bài bằng AI" }).click();
  await page.getByText("AI đã chấm xong.", { exact: false }).waitFor();
  assert.equal(aiCalls, 1);
  await page.getByRole("button", { name: /^Câu 5:/ }).click();
  await top();
  await shot("15-ai-grading-mock");
  await page.getByRole("button", { name: "Lưu kết quả vào lịch sử" }).click();
  await page.getByTestId("paper-result").waitFor();

  await page.reload({ waitUntil: "networkidle" });
  if (await page.getByRole("button", { name: "Vào học ngay" }).isVisible().catch(() => false)) {
    await page.getByRole("button", { name: "Vào học ngay" }).click();
  }
  await nav.getByRole("button", { name: "Kho đề thi chọn lọc" }).click();
  await page.getByRole("button", { name: /Lịch sử thi/ }).click();
  assert.equal(await page.getByTestId("paper-history-item").count(), 2);
  const leaked = await page.evaluate(() => JSON.stringify(localStorage).includes("test-key-not-real"));
  assert.equal(leaked, false);

  await nav.getByRole("button", { name: "Cài đặt", exact: true }).click();
  await page.getByRole("button", { name: "AI chấm ảnh" }).click();
  await shot("16-ai-settings");

  await nav.getByRole("button", { name: "Kho đề thi chọn lọc" }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await top();
  await shot("17-library-mobile");

  console.log("PAGE_ERRORS:", errors.length, errors);
  assert.equal(errors.length, 0);
  console.log("V109_CAPTURE_OK");
} finally {
  if (browser) await browser.close();
  try { process.kill(-server.pid, "SIGTERM"); } catch { server.kill("SIGTERM"); }
}
