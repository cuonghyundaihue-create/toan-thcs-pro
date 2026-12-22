import React from "react";
import { DownloadCloud, RefreshCw, Sparkles, X } from "lucide-react";
import { UpdateStatus } from "../types";

interface UpdateBannerProps {
  status: UpdateStatus;
  onInstallNow: () => void;
  onDismiss: () => void;
}

export const UpdateBanner: React.FC<UpdateBannerProps> = ({ status, onInstallNow, onDismiss }) => {
  if (status.status !== "available" && status.status !== "downloading" && status.status !== "downloaded") {
    return null;
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm rounded-2xl bg-slate-900 text-white shadow-2xl border border-slate-700 p-4 animate-fade-in">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-indigo-500/20 text-indigo-300 flex items-center justify-center shrink-0">
          {status.status === "downloaded" ? <Sparkles className="w-5 h-5" /> : <DownloadCloud className="w-5 h-5" />}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-sm font-bold">
              {status.status === "downloaded"
                ? `Bản mới v${status.version} đã sẵn sàng`
                : `Đang cập nhật tự động`}
            </h4>
            <button onClick={onDismiss} className="text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-slate-300 mt-1 leading-relaxed">{status.message}</p>
          {status.status === "downloading" && typeof status.percent === "number" && (
            <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-700 overflow-hidden">
              <div className="h-full bg-indigo-400 transition-all" style={{ width: `${status.percent}%` }} />
            </div>
          )}
          {status.status === "downloaded" && (
            <div className="mt-3 flex items-center gap-2">
              <button
                onClick={onInstallNow}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-xs font-bold text-white transition"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Cập nhật ngay
              </button>
              <button
                onClick={onDismiss}
                className="px-2.5 py-1.5 rounded-lg text-xs text-slate-300 hover:text-white"
              >
                Để tự cài khi tắt app
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
