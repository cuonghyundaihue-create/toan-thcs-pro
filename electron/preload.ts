import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("mathApp", {
  isElectron: true,
  readDb: (): Promise<string | null> => ipcRenderer.invoke("db:read"),
  writeDb: (raw: string): Promise<boolean> => ipcRenderer.invoke("db:write", raw),
  hashPassword: (password: string, salt?: string): Promise<{ hash: string; salt: string }> =>
    ipcRenderer.invoke("auth:hash", password, salt),
  verifyPassword: (password: string, hash: string, salt: string): Promise<boolean> =>
    ipcRenderer.invoke("auth:verify", password, hash, salt),
  saveHandwriting: (id: string, dataUrl: string): Promise<string> =>
    ipcRenderer.invoke("handwriting:save", id, dataUrl),
  exportReport: (action: "pdf" | "print", filename: string): Promise<{ ok: boolean; canceled?: boolean; error?: string }> =>
    ipcRenderer.invoke("report:export", action, filename),
  visionStatus: () => ipcRenderer.invoke("vision:status"),
  visionSave: (input: unknown) => ipcRenderer.invoke("vision:save", input),
  visionDelete: (provider: unknown) => ipcRenderer.invoke("vision:delete", provider),
  visionGrade: (request: unknown) => ipcRenderer.invoke("vision:grade", request),
  getVersion: (): Promise<string> => ipcRenderer.invoke("app:getVersion"),
  checkForUpdates: (): Promise<{ ok: boolean; error?: string; mode?: string }> =>
    ipcRenderer.invoke("updater:check"),
  installUpdateNow: (): Promise<void> => ipcRenderer.invoke("updater:install"),
  onUpdateStatus: (callback: (payload: Record<string, unknown>) => void) => {
    const handler = (_event: Electron.IpcRendererEvent, payload: Record<string, unknown>) => callback(payload);
    ipcRenderer.on("update-status", handler);
    return () => ipcRenderer.removeListener("update-status", handler);
  }
});
