import { app, ipcMain, safeStorage, BrowserWindow } from "electron";
import fs from "node:fs";
import path from "node:path";
import {
  DEFAULT_VISION_MODELS, gradeWithVision, isProvider, validModel,
  VisionConfigInput, VisionProvider, VisionRequest, VisionStatus
} from "../src/engine/visionGrading";

interface Stored {
  model: string;
  encrypted?: string;
}
const memory: Partial<Record<VisionProvider, string>> = {};

function file(): string {
  return path.join(app.getPath("userData"), "vision-config.json");
}
function load(): Partial<Record<VisionProvider, Stored>> {
  try {
    const data = JSON.parse(fs.readFileSync(file(), "utf8"));
    return data && typeof data === "object" ? data : {};
  } catch {
    return {};
  }
}
function save(data: Partial<Record<VisionProvider, Stored>>) {
  const target = file();
  fs.writeFileSync(target + ".tmp", JSON.stringify(data), { mode: 0o600 });
  fs.renameSync(target + ".tmp", target);
}
function canEncrypt(): boolean {
  if (!safeStorage.isEncryptionAvailable()) return false;
  if (process.platform === "linux" && safeStorage.getSelectedStorageBackend() === "basic_text") return false;
  return true;
}
function getKey(p: VisionProvider): string {
  if (memory[p]) return memory[p]!;
  const s = load()[p];
  if (s?.encrypted && canEncrypt()) {
    try {
      return safeStorage.decryptString(Buffer.from(s.encrypted, "base64"));
    } catch {
      return "";
    }
  }
  return "";
}
function status(): VisionStatus[] {
  const data = load();
  return (["gemini", "openai"] as const).map((p) => ({
    provider: p,
    configured: Boolean(getKey(p)),
    model: data[p]?.model || DEFAULT_VISION_MODELS[p],
    persistent: Boolean(data[p]?.encrypted)
  }));
}

export function registerVision(getWindow: () => BrowserWindow | null) {
  const check = (sender: Electron.WebContents) => {
    const w = getWindow();
    if (!w || w.isDestroyed() || sender !== w.webContents) throw new Error("Yêu cầu không hợp lệ.");
  };
  ipcMain.handle("vision:status", (e) => {
    check(e.sender);
    return status();
  });
  ipcMain.handle("vision:save", (e, input: VisionConfigInput) => {
    check(e.sender);
    try {
      if (!input || !isProvider(input.provider) || !validModel(input.model)) throw new Error("Tên mô hình hoặc dịch vụ AI không hợp lệ.");
      const p = input.provider;
      const data = load();
      const key = typeof input.apiKey === "string" ? input.apiKey.trim() : "";
      if (key.length > 500 || /\s/.test(key)) throw new Error("API Key không hợp lệ.");
      const next: Stored = { model: input.model, encrypted: data[p]?.encrypted };
      if (key) {
        if (canEncrypt()) {
          next.encrypted = safeStorage.encryptString(key).toString("base64");
          delete memory[p];
        } else {
          delete next.encrypted;
          memory[p] = key;
        }
      }
      data[p] = next;
      save(data);
      return { ok: true, status: status() };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : "Không lưu được cấu hình AI." };
    }
  });
  ipcMain.handle("vision:delete", (e, p: unknown) => {
    check(e.sender);
    if (!isProvider(p)) throw new Error("Dịch vụ AI không hợp lệ.");
    delete memory[p];
    const data = load();
    delete data[p];
    save(data);
    return status();
  });
  ipcMain.handle("vision:grade", async (e, req: VisionRequest) => {
    check(e.sender);
    try {
      if (!req || !isProvider(req.provider)) throw new Error("Dịch vụ AI không hợp lệ.");
      const model = load()[req.provider]?.model || DEFAULT_VISION_MODELS[req.provider];
      const result = await gradeWithVision(req, getKey(req.provider), model);
      return { ok: true, result };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : "Không chấm được bài bằng AI." };
    }
  });
}
