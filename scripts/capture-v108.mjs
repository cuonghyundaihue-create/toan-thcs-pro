import assert from "node:assert/strict";
import path from "node:path";
import fs from "node:fs";

export async function captureV108(page, outDir) {
  fs.mkdirSync(outDir, { recursive: true });
  const nav = page.locator("aside nav");
  const shot = async (name, fullPage = false) => {
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(outDir, name + ".png"), fullPage });
  };
  const checkLayout = async (name) => {
    const result = await page.evaluate(() => {
      const badSvg = [...document.querySelectorAll("svg *")].some((el) =>
        [...el.attributes].some((a) => /NaN|Infinity/.test(a.value))
      );
      return {
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        katex: document.querySelectorAll(".katex-error").length,
        badSvg
      };
    });
    assert.deepEqual(result, { overflow: false, katex: 0, badSvg: false }, "Lỗi giao diện: " + name);
  };

  await page.setViewportSize({ width: 1440, height: 900 });
  await nav.getByRole("button", { name: "Phòng thí nghiệm" }).click();
  const topics = [
    ["Hình chữ nhật", "10-lab-rectangle"],
    ["Tam giác", "11-lab-triangle"],
    ["Hàm số bậc nhất", "12-lab-linear"],
    ["Pythagore", "13-lab-pythagoras"],
    ["Parabol", "14-lab-parabola"],
    ["Đường tròn", "15-lab-circle"]
  ];
  for (const [title, file] of topics) {
    await page.getByRole("tab", { name: new RegExp(title) }).click();
    await page.evaluate(() => window.scrollTo(0, 0));
    await checkLayout(title);
    await shot(file);
  }

  await page.getByRole("button", { name: "Tiếp tuyến và cát tuyến" }).click();
  await checkLayout("Tiếp tuyến");
  await shot("16-lab-tangent");

  // Kéo thử đỉnh tam giác và kiểm tra số liệu thay đổi.
  await page.getByRole("tab", { name: /Tam giác/ }).click();
  const before = await page.getByTestId("lab-stats").innerText();
  const handle = page.locator('[data-handle="A"]');
  const box = await handle.boundingBox();
  assert(box);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 80, box.y + box.height / 2 + 40, { steps: 8 });
  await page.mouse.up();
  assert.notEqual(await page.getByTestId("lab-stats").innerText(), before);
  await page.getByRole("button", { name: "Đặt lại" }).click();
  assert.equal(await page.getByTestId("lab-stats").innerText(), before);

  await page.setViewportSize({ width: 1024, height: 680 });
  for (const [title] of topics) {
    await page.getByRole("tab", { name: new RegExp(title) }).click();
    await checkLayout("1024 " + title);
  }
  await page.getByRole("tab", { name: /Parabol/ }).click();
  await shot("17-lab-1024");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("tab", { name: /Hàm số bậc nhất/ }).click();
  await page.getByRole("heading", { name: "Đồ thị hàm số bậc nhất", exact: true }).scrollIntoViewIfNeeded();
  await checkLayout("390 lab");
  await shot("18-lab-mobile");

  await page.setViewportSize({ width: 1440, height: 900 });
  await nav.getByRole("button", { name: "Báo cáo phụ huynh" }).click();
  await page.evaluate(() => window.scrollTo(0, 0));
  await checkLayout("Báo cáo tuần");
  await shot("19-parent-report-week");

  const range = await page.getByTestId("report-range").innerText();
  await page.getByRole("button", { name: "Kỳ trước", exact: true }).click();
  assert.notEqual(await page.getByTestId("report-range").innerText(), range);
  await page.getByRole("button", { name: "Kỳ sau", exact: true }).click();
  assert.equal(await page.getByTestId("report-range").innerText(), range);

  await page.getByRole("button", { name: "Theo tháng" }).click();
  await checkLayout("Báo cáo tháng");
  await shot("20-parent-report-month");

  await page.getByRole("button", { name: /^Câu chưa đúng/ }).click();
  await page.waitForTimeout(700);
  await shot("21-parent-report-detail");

  await page.getByLabel("Ghi chú của phụ huynh (không bắt buộc)").fill("Cuối tuần cùng con ôn lại các câu chưa đúng.");
  await page.pdf({
    path: path.join(outDir, "22-parent-report.pdf"),
    format: "A4",
    printBackground: true,
    preferCSSPageSize: true
  });

  await page.setViewportSize({ width: 1024, height: 680 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await checkLayout("1024 report");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await checkLayout("390 report");
  await page.getByRole("heading", { name: "Báo cáo cho phụ huynh" }).scrollIntoViewIfNeeded();
  await shot("23-parent-report-mobile");
  await page.setViewportSize({ width: 1440, height: 900 });
}
