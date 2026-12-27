import React, { useEffect, useId, useState } from "react";
import { visionDelete, visionSave, visionStatus } from "../services/vision";
import { DEFAULT_VISION_MODELS, VisionProvider, VisionStatus } from "../engine/visionGrading";

export const VisionSettings: React.FC<{
  provider?: VisionProvider;
  onProviderChange?: (p: VisionProvider) => void;
  onSaved?: () => void;
}> = ({ provider: controlled, onProviderChange, onSaved }) => {
  const [local, setLocal] = useState<VisionProvider>("gemini");
  const provider = controlled || local;
  const [statuses, setStatuses] = useState<VisionStatus[]>([]);
  const [key, setKey] = useState("");
  const [model, setModel] = useState(DEFAULT_VISION_MODELS.gemini);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const id = useId();

  useEffect(() => {
    visionStatus().then(setStatuses).catch(() => setMessage("Không đọc được cấu hình AI."));
  }, []);
  const current = statuses.find((s) => s.provider === provider);
  useEffect(() => {
    setModel(current?.model || DEFAULT_VISION_MODELS[provider]);
    setKey("");
  }, [provider, current?.model]);

  const change = (p: VisionProvider) => {
    setLocal(p);
    onProviderChange?.(p);
    setMessage("");
  };
  const save = async () => {
    setBusy(true);
    setMessage("");
    try {
      if (!key.trim() && !current?.configured) throw new Error("Hãy nhập API Key.");
      setStatuses(await visionSave({ provider, apiKey: key.trim(), model: model.trim() }));
      setKey("");
      setMessage("Đã lưu cấu hình AI.");
      onSaved?.();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Không lưu được cấu hình AI.");
    } finally {
      setBusy(false);
    }
  };
  const remove = async () => {
    setBusy(true);
    try {
      setStatuses(await visionDelete(provider));
      setKey("");
      setMessage("Đã xóa API Key.");
    } catch {
      setMessage("Không xóa được API Key.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3 text-sm">
      <div>
        <label htmlFor={id + "-provider"} className="block font-bold text-slate-700 mb-1">Dịch vụ AI chấm ảnh</label>
        <select id={id + "-provider"} value={provider} onChange={(e) => change(e.target.value as VisionProvider)}
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2">
          <option value="gemini">Google Gemini</option>
          <option value="openai">OpenAI</option>
        </select>
      </div>
      <p className="text-xs text-slate-600">
        {current?.configured
          ? current.persistent ? "Đã lưu API Key được mã hóa trên máy này." : "Đã nhập API Key; khóa chỉ được giữ trong phiên chạy hiện tại."
          : "Chưa có API Key. Bạn vẫn có thể chấm ngoại tuyến theo barem."}
      </p>
      <div>
        <label htmlFor={id + "-key"} className="block font-bold text-slate-700 mb-1">API Key</label>
        <input id={id + "-key"} type="password" autoComplete="off" value={key} onChange={(e) => setKey(e.target.value)}
          placeholder={current?.configured ? "Nhập khóa mới nếu muốn thay đổi" : "Dán API Key của bạn"}
          className="w-full rounded-xl border border-slate-300 px-3 py-2" />
      </div>
      <div>
        <label htmlFor={id + "-model"} className="block font-bold text-slate-700 mb-1">Mô hình AI</label>
        <input id={id + "-model"} value={model} onChange={(e) => setModel(e.target.value)}
          className="w-full rounded-xl border border-slate-300 px-3 py-2" />
      </div>
      <p className="text-xs text-slate-500 leading-relaxed">
        Cấu hình dùng chung cho các tài khoản trên máy này. Chỉ khi bấm chấm bằng AI, ứng dụng mới gửi ảnh bài làm, đề bài và barem tới dịch vụ đã chọn. Nhà cung cấp có thể tính phí theo tài khoản của bạn.
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={save} className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold disabled:opacity-50">Lưu cấu hình AI</button>
        {current?.configured && <button type="button" disabled={busy} onClick={remove} className="px-4 py-2 rounded-xl border border-rose-200 text-rose-700 font-bold disabled:opacity-50">Xóa API Key</button>}
      </div>
      {message && <p role="status" className="text-xs font-semibold text-slate-700">{message}</p>}
    </div>
  );
};
