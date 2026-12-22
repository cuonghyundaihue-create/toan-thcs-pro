import { app, BrowserWindow, ipcMain, shell as electronShell } from "electron";
import path from "node:path";
import fs from "node:fs";
import crypto from "node:crypto";
import { autoUpdater } from "electron-updater";

let mainWindow: BrowserWindow | null = null;

function getDbPath(): string {
  return path.join(app.getPath("userData"), "toan-thcs-db.json");
}

function getHandwritingDir(): string {
  const dir = path.join(app.getPath("userData"), "handwriting");
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

function readDb(): string | null {
  const p = getDbPath();
  if (!fs.existsSync(p)) return null;
  try {
    return fs.readFileSync(p, "utf-8");
  } catch {
    return null;
  }
}

function writeDb(raw: string): boolean {
  const p = getDbPath();
  const tmp = p + ".tmp";
  fs.writeFileSync(tmp, raw, "utf-8");
  fs.renameSync(tmp, p);
  return true;
}

function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const s = salt || crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, s, 100000, 32, "sha512").toString("hex");
  return { hash, salt: s };
}

function verifyPassword(password: string, hash: string, salt: string): boolean {
  const derived = crypto.pbkdf2Sync(password, salt, 100000, 32, "sha512").toString("hex");
  return crypto.timingSafeEqual(Buffer.from(derived, "hex"), Buffer.from(hash, "hex"));
}

function sendUpdateStatus(payload: Record<string, unknown>) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send("update-status", payload);
  }
}

function setupAutoUpdater() {
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.allowPrerelease = false;

  autoUpdater.on("checking-for-update", () => {
    sendUpdateStatus({ status: "checking", message: "Đang kiểm tra phiên bản mới..." });
  });

  autoUpdater.on("update-available", (info) => {
    sendUpdateStatus({
      status: "available",
      version: info.version,
      message: `Phát hiện phiên bản mới v${info.version}. Đang tự động tải về trong nền...`,
      releaseNotes: typeof info.releaseNotes === "string" ? info.releaseNotes : ""
    });
  });

  autoUpdater.on("download-progress", (progress) => {
    sendUpdateStatus({
      status: "downloading",
      percent: Math.round(progress.percent),
      message: `Đang tải bản cập nhật (${Math.round(progress.percent)}%)...`
    });
  });

  autoUpdater.on("update-downloaded", (info) => {
    sendUpdateStatus({
      status: "downloaded",
      version: info.version,
      message: `Đã tải xong v${info.version}. Tự động cài đặt khi tắt ứng dụng hoặc bấm Cập nhật ngay.`
    });
  });

  autoUpdater.on("update-not-available", () => {
    sendUpdateStatus({
      status: "up-to-date",
      version: app.getVersion(),
      message: `Bạn đang dùng phiên bản mới nhất (v${app.getVersion()}).`
    });
  });

  autoUpdater.on("error", (err) => {
    sendUpdateStatus({
      status: "error",
      message: `Không thể kiểm tra cập nhật lúc này (sẽ tự thử lại sau): ${err?.message || "Lỗi mạng"}`
    });
  });

  if (app.isPackaged) {
    setTimeout(() => {
      autoUpdater.checkForUpdates().catch(() => {});
    }, 4000);
    setInterval(() => {
      autoUpdater.checkForUpdates().catch(() => {});
    }, 4 * 60 * 60 * 1000);
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 1024,
    minHeight: 680,
    title: "Toán THCS Pro — Học Toán Cấp 2 Thông Minh",
    backgroundColor: "#f8fafc",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    electronShell.openExternal(url);
    return { action: "deny" };
  });

  const devUrl = process.env.VITE_DEV_SERVER_URL;
  if (devUrl) {
    mainWindow.loadURL(devUrl);
  } else {
    mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
  }
}

app.whenReady().then(() => {
  ipcMain.handle("db:read", () => readDb());
  ipcMain.handle("db:write", (_e, raw: string) => writeDb(raw));
  ipcMain.handle("auth:hash", (_e, password: string, salt?: string) => hashPassword(password, salt));
  ipcMain.handle("auth:verify", (_e, password: string, hash: string, salt: string) =>
    verifyPassword(password, hash, salt)
  );
  ipcMain.handle("handwriting:save", (_e, id: string, dataUrl: string) => {
    const base64 = dataUrl.replace(/^data:image\/png;base64,/, "");
    const safeId = id.replace(/[^a-zA-Z0-9_-]/g, "");
    const filePath = path.join(getHandwritingDir(), `${safeId}.png`);
    fs.writeFileSync(filePath, Buffer.from(base64, "base64"));
    return filePath;
  });
  ipcMain.handle("app:getVersion", () => app.getVersion());
  ipcMain.handle("updater:check", async () => {
    if (!app.isPackaged) {
      sendUpdateStatus({
        status: "up-to-date",
        version: app.getVersion(),
        message: `Đang chạy bản phát triển v${app.getVersion()}. Tự động cập nhật hoạt động ở bản cài đặt Windows.`
      });
      return { ok: true, mode: "dev" };
    }
    try {
      await autoUpdater.checkForUpdates();
      return { ok: true };
    } catch (err: unknown) {
      return { ok: false, error: err instanceof Error ? err.message : String(err) };
    }
  });
  ipcMain.handle("updater:install", () => {
    autoUpdater.quitAndInstall(false, true);
  });

  createWindow();
  setupAutoUpdater();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
