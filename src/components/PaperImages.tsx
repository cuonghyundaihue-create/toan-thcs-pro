import React, { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Camera, ChevronLeft, ChevronRight, RotateCw, Trash2, Upload, X, ZoomIn, ZoomOut } from "lucide-react";
import { MAX_PAPER_PAGES, moveItem } from "../engine/paperExam";

export interface PaperPage {
  id: string;
  data: string;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Không đọc được ảnh. Hãy chọn ảnh JPG, PNG hoặc WEBP khác."));
    img.src = src;
  });
}

function draw(source: CanvasImageSource, width: number, height: number, rotate = false): string {
  if (!width || !height) throw new Error("Ảnh chưa sẵn sàng.");
  const scale = Math.min(1, 1600 / Math.max(width, height));
  const w = Math.max(1, Math.round(width * scale));
  const h = Math.max(1, Math.round(height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = rotate ? h : w;
  canvas.height = rotate ? w : h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Không xử lý được ảnh.");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (rotate) {
    ctx.translate(canvas.width, 0);
    ctx.rotate(Math.PI / 2);
  }
  ctx.drawImage(source, 0, 0, w, h);
  return canvas.toDataURL("image/jpeg", 0.82);
}

export async function rotateImage(src: string): Promise<string> {
  const img = await loadImage(src);
  return draw(img, img.naturalWidth, img.naturalHeight, true);
}

export async function fileToImage(file: File): Promise<string> {
  const allowed = ["image/jpeg", "image/png", "image/webp"];
  if (!allowed.includes(file.type)) throw new Error("Tệp “" + file.name + "” không được hỗ trợ. Chỉ nhận ảnh JPG, PNG hoặc WEBP.");
  if (file.size > 20 * 1024 * 1024) throw new Error("Tệp “" + file.name + "” lớn hơn 20 MB.");
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    return draw(img, img.naturalWidth, img.naturalHeight);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function newId(): string {
  return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
}

export const PaperViewer: React.FC<{ images: string[]; onRotate?: (index: number) => void }> = ({ images, onRotate }) => {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(100);
  const i = Math.min(index, Math.max(0, images.length - 1));
  if (!images.length) return <div className="rounded-xl bg-slate-50 p-8 text-center text-sm text-slate-500">Chưa có ảnh bài làm.</div>;
  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden" data-testid="paper-viewer">
      <div className="flex flex-wrap items-center justify-between gap-2 p-2 border-b border-slate-100">
        <div className="flex items-center gap-1">
          <button type="button" aria-label="Trang trước" disabled={i === 0} onClick={() => setIndex(i - 1)} className="p-2 rounded-lg hover:bg-slate-100 disabled:opacity-30"><ChevronLeft className="w-4 h-4" /></button>
          <span className="text-xs font-bold whitespace-nowrap">Trang {i + 1}/{images.length}</span>
          <button type="button" aria-label="Trang sau" disabled={i === images.length - 1} onClick={() => setIndex(i + 1)} className="p-2 rounded-lg hover:bg-slate-100 disabled:opacity-30"><ChevronRight className="w-4 h-4" /></button>
        </div>
        <div className="flex items-center gap-1">
          <button type="button" aria-label="Thu nhỏ ảnh" disabled={zoom <= 50} onClick={() => setZoom((z) => Math.max(50, z - 25))} className="p-2 rounded-lg hover:bg-slate-100 disabled:opacity-30"><ZoomOut className="w-4 h-4" /></button>
          <button type="button" onClick={() => setZoom(100)} className="text-xs font-bold px-1" title="Đưa về 100%">{zoom}%</button>
          <button type="button" aria-label="Phóng to ảnh" disabled={zoom >= 300} onClick={() => setZoom((z) => Math.min(300, z + 25))} className="p-2 rounded-lg hover:bg-slate-100 disabled:opacity-30"><ZoomIn className="w-4 h-4" /></button>
          {onRotate && <button type="button" aria-label="Xoay trang đang xem" onClick={() => onRotate(i)} className="p-2 rounded-lg hover:bg-slate-100"><RotateCw className="w-4 h-4" /></button>}
        </div>
      </div>
      <div className="bg-slate-100 overflow-auto h-[420px] lg:h-[560px]">
        <img src={images[i]} alt={"Bài làm trang " + (i + 1)} style={{ width: zoom + "%", maxWidth: "none" }} className="block mx-auto" />
      </div>
    </div>
  );
};

export const PaperImages: React.FC<{
  pages: PaperPage[];
  setPages: React.Dispatch<React.SetStateAction<PaperPage[]>>;
  onBusyChange: (busy: boolean) => void;
}> = ({ pages, setPages, onBusyChange }) => {
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [camera, setCamera] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const cameraToken = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const pagesRef = useRef(pages);
  pagesRef.current = pages;
  const busyRef = useRef(false);

  const stopCamera = () => {
    cameraToken.current++;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };
  useEffect(() => () => stopCamera(), []);

  useEffect(() => {
    if (camera && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [camera, cameraReady]);

  const startCamera = async () => {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Máy này không hỗ trợ mở camera. Bạn có thể tải ảnh chụp vở lên.");
      return;
    }
    const token = ++cameraToken.current;
    setCamera(true);
    setCameraReady(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false
      });
      if (token !== cameraToken.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      streamRef.current = stream;
      setCameraReady(true);
    } catch (e) {
      if (token !== cameraToken.current) return;
      setCamera(false);
      const name = e instanceof DOMException ? e.name : "";
      setError(name === "NotAllowedError"
        ? "Ứng dụng chưa được cấp quyền dùng camera. Hãy cho phép camera trong cài đặt Windows hoặc tải ảnh lên."
        : "Không mở được camera. Hãy kiểm tra kết nối camera hoặc tải ảnh lên.");
    }
  };
  const closeCamera = () => {
    stopCamera();
    setCamera(false);
    setCameraReady(false);
  };

  const capture = () => {
    try {
      const v = videoRef.current;
      if (!v) return;
      if (pagesRef.current.length >= MAX_PAPER_PAGES) throw new Error("Mỗi bài tối đa " + MAX_PAPER_PAGES + " trang ảnh.");
      const data = draw(v, v.videoWidth, v.videoHeight);
      const next = [...pagesRef.current, { id: newId(), data }];
      pagesRef.current = next;
      setPages(next);
      setError("");
      if (next.length >= MAX_PAPER_PAGES) closeCamera();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không chụp được ảnh.");
    }
  };

  const run = async (fn: () => Promise<void>) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    onBusyChange(true);
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không xử lý được ảnh.");
    } finally {
      busyRef.current = false;
      setBusy(false);
      onBusyChange(false);
    }
  };

  const addFiles = (files: File[]) => run(async () => {
    const added: PaperPage[] = [];
    const errors: string[] = [];
    for (const f of files) {
      if (pagesRef.current.length + added.length >= MAX_PAPER_PAGES) {
        errors.push("Mỗi bài tối đa " + MAX_PAPER_PAGES + " trang ảnh. Các ảnh vượt giới hạn chưa được thêm.");
        break;
      }
      try {
        added.push({ id: newId(), data: await fileToImage(f) });
      } catch (e) {
        errors.push(e instanceof Error ? e.message : "Không đọc được ảnh.");
      }
    }
    if (added.length) {
      const next = [...pagesRef.current, ...added];
      pagesRef.current = next;
      setPages(next);
    }
    if (errors.length) setError(errors.join(" "));
  });

  const rotate = (index: number) => run(async () => {
    const p = pagesRef.current[index];
    if (!p) return;
    const data = await rotateImage(p.data);
    setPages((old) => old.map((x) => x.id === p.id ? { ...x, data } : x));
  });

  const small = "p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-30";
  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void addFiles(Array.from(e.dataTransfer.files));
        }}
        data-testid="paper-dropzone"
        className={"rounded-2xl border-2 border-dashed p-6 text-center transition " + (dragging ? "border-indigo-500 bg-indigo-50" : "border-indigo-200 bg-indigo-50/40")}
      >
        <Upload className="w-8 h-8 text-indigo-500 mx-auto mb-2" />
        <p className="font-bold text-slate-800">Kéo và thả ảnh chụp vở vào đây</p>
        <p className="text-xs text-slate-500 mt-1 mb-4">Nhận ảnh JPG, PNG, WEBP · Tối đa {MAX_PAPER_PAGES} trang · Mỗi tệp không quá 20 MB</p>
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" disabled={busy || pages.length >= MAX_PAPER_PAGES} onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold disabled:opacity-50">
            <Upload className="w-4 h-4" /> Tải ảnh lên
          </button>
          <button type="button" disabled={busy || camera || pages.length >= MAX_PAPER_PAGES} onClick={startCamera}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-indigo-200 text-indigo-700 text-sm font-bold disabled:opacity-50">
            <Camera className="w-4 h-4" /> Chụp bằng camera
          </button>
        </div>
        <input ref={inputRef} type="file" multiple accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          aria-label="Chọn ảnh bài làm" className="hidden"
          onChange={(e) => {
            const files = Array.from(e.target.files || []);
            e.target.value = "";
            void addFiles(files);
          }} />
      </div>

      {camera && (
        <div className="rounded-2xl bg-slate-900 p-4 text-white space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold">Đặt trang vở ngay ngắn, đủ sáng rồi chụp từng trang</span>
            <button type="button" aria-label="Tắt camera" onClick={closeCamera} className="p-1.5 rounded-lg hover:bg-white/10"><X className="w-5 h-5" /></button>
          </div>
          <video ref={videoRef} autoPlay playsInline muted className="w-full max-h-[420px] rounded-xl bg-black object-contain" />
          {!cameraReady && <p className="text-sm text-center">Đang mở camera…</p>}
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" disabled={!cameraReady || busy} onClick={capture} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-slate-900 font-bold text-sm disabled:opacity-50">
              <Camera className="w-4 h-4" /> Chụp trang {pages.length + 1}
            </button>
            <button type="button" onClick={closeCamera} className="px-4 py-2.5 rounded-xl border border-white/30 text-sm font-bold">Chụp xong</button>
          </div>
        </div>
      )}

      {busy && <p role="status" className="text-sm text-indigo-700">Đang xử lý ảnh…</p>}
      {error && <p role="alert" className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-sm text-rose-700">{error}</p>}

      {pages.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <h4 className="text-sm font-extrabold text-slate-800">Các trang đã nộp ({pages.length})</h4>
            {pages.map((p, i) => (
              <div key={p.id} data-testid="paper-page" className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-2">
                <img src={p.data} alt={"Ảnh thu nhỏ trang " + (i + 1)} className="w-16 h-20 object-cover rounded-lg bg-slate-100" />
                <span className="flex-1 text-sm font-bold">Trang {i + 1}</span>
                <div className="flex gap-1">
                  <button type="button" className={small} aria-label={"Đưa trang " + (i + 1) + " lên"} disabled={busy || i === 0} onClick={() => setPages((old) => moveItem(old, i, i - 1))}><ArrowUp className="w-4 h-4" /></button>
                  <button type="button" className={small} aria-label={"Đưa trang " + (i + 1) + " xuống"} disabled={busy || i === pages.length - 1} onClick={() => setPages((old) => moveItem(old, i, i + 1))}><ArrowDown className="w-4 h-4" /></button>
                  <button type="button" className={small} aria-label={"Xoay trang " + (i + 1)} disabled={busy} onClick={() => rotate(i)}><RotateCw className="w-4 h-4" /></button>
                  <button type="button" className={small + " text-rose-600"} aria-label={"Xóa trang " + (i + 1)} disabled={busy} onClick={() => setPages((old) => old.filter((x) => x.id !== p.id))}><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
          <PaperViewer images={pages.map((p) => p.data)} onRotate={busy ? undefined : rotate} />
        </div>
      )}
    </div>
  );
};
