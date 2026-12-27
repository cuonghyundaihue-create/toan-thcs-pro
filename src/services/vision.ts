import {
  DEFAULT_VISION_MODELS, gradeWithVision, validModel,
  VisionConfigInput, VisionProvider, VisionRequest, VisionResponse, VisionStatus
} from "../engine/visionGrading";

// Bản xem trước trên trình duyệt chỉ giữ khóa trong bộ nhớ của phiên.
const browserConfig: Partial<Record<VisionProvider, { key: string; model: string }>> = {};

function browserStatus(): VisionStatus[] {
  return (["gemini", "openai"] as const).map((p) => ({
    provider: p,
    configured: Boolean(browserConfig[p]?.key),
    model: browserConfig[p]?.model || DEFAULT_VISION_MODELS[p],
    persistent: false
  }));
}

export async function visionStatus(): Promise<VisionStatus[]> {
  if (window.mathApp?.visionStatus) return window.mathApp.visionStatus();
  return browserStatus();
}

export async function visionSave(input: VisionConfigInput): Promise<VisionStatus[]> {
  if (window.mathApp?.visionSave) {
    const r = await window.mathApp.visionSave(input);
    if (!r.ok) throw new Error(r.error || "Không lưu được cấu hình AI.");
    return r.status || visionStatus();
  }
  if (!validModel(input.model)) throw new Error("Tên mô hình không hợp lệ.");
  const key = input.apiKey?.trim() || browserConfig[input.provider]?.key || "";
  browserConfig[input.provider] = { key, model: input.model };
  return browserStatus();
}

export async function visionDelete(p: VisionProvider): Promise<VisionStatus[]> {
  if (window.mathApp?.visionDelete) return window.mathApp.visionDelete(p);
  delete browserConfig[p];
  return browserStatus();
}

export async function visionGrade(req: VisionRequest): Promise<VisionResponse> {
  try {
    if (window.mathApp?.visionGrade) return await window.mathApp.visionGrade(req);
    const c = browserConfig[req.provider];
    return { ok: true, result: await gradeWithVision(req, c?.key || "", c?.model || DEFAULT_VISION_MODELS[req.provider]) };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Không chấm được bài bằng AI." };
  }
}
