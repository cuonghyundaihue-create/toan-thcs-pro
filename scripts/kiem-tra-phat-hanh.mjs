// node scripts/kiem-tra-phat-hanh.mjs cau-hinh <phiên bản đang phát hành>
// node scripts/kiem-tra-phat-hanh.mjs bo-cai
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const [mode, latest] = process.argv.slice(2);
const pkg = JSON.parse(fs.readFileSync("package.json", "utf-8"));
const { version } = pkg;
const errors = [];
const check = (ok, message) => {
  console.log(`${ok ? "OK " : "LỖI"} ${message}`);
  if (!ok) errors.push(message);
};

function compare(a, b) {
  const [x, y] = [a, b].map((v) => v.split(".").map(Number));
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i];
  return 0;
}

if (mode === "cau-hinh") {
  const publish = pkg.build.publish;
  check(/^\d+\.\d+\.\d+$/.test(version), `version có dạng X.Y.Z (${version})`);
  check(pkg.build.appId === "vn.toanthcs.pro", "giữ nguyên appId vn.toanthcs.pro");
  check(pkg.productName === "Toán THCS Pro", "giữ nguyên productName (đổi tên sẽ làm mất thư mục dữ liệu học)");
  check(pkg.name === "toan-thcs-pro", "giữ nguyên name");
  check(
    Array.isArray(publish) &&
      publish.length === 1 &&
      publish[0].provider === "github" &&
      publish[0].owner === "cuonghyundaihue-create" &&
      publish[0].repo === "toan-thcs-pro" &&
      publish[0].releaseType === "release",
    "giữ nguyên cấu hình publish"
  );
  check(pkg.build.directories.output === `releases/v${version}`, `thư mục output là releases/v${version}`);
  check(
    fs.readFileSync("src/pages/SettingsPage.tsx", "utf-8").includes(`v${version}`),
    `SettingsPage có nhật ký v${version}`
  );
  check(
    fs.readFileSync("src/pages/AuthPage.tsx", "utf-8").includes(`v${version}`),
    `màn hình đăng nhập hiện v${version}`
  );
  check(Boolean(latest) && compare(version, latest) >= 0, `version ${version} không thấp hơn bản đang phát hành ${latest}`);
} else if (mode === "bo-cai") {
  const dir = pkg.build.directories.output;
  const exe = `Toan-THCS-Pro-Setup-${version}.exe`;
  const data = fs.readFileSync(path.join(dir, exe));
  const yml = fs.readFileSync(path.join(dir, "latest.yml"), "utf-8");
  const update = fs.readFileSync(path.join(dir, "win-unpacked/resources/app-update.yml"), "utf-8");
  const sha512 = crypto.createHash("sha512").update(data).digest("base64");
  check(data.length > 50_000_000, `bộ cài có dung lượng hợp lý (${data.length} byte)`);
  check(fs.statSync(path.join(dir, `${exe}.blockmap`)).size > 0, "có blockmap");
  check(yml.includes(`version: ${version}`), "latest.yml đúng version");
  check(yml.includes(exe) && yml.includes(sha512), "latest.yml đúng tên tệp và mã sha512");
  check(
    /provider: github/.test(update) && /owner: cuonghyundaihue-create/.test(update) && /repo: toan-thcs-pro/.test(update),
    "app-update.yml trỏ đúng GitHub Releases"
  );
} else {
  errors.push("Cách dùng: cau-hinh <phiên bản> | bo-cai");
  console.error(errors[0]);
}

if (errors.length) process.exit(1);
