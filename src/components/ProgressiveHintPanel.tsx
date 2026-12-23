import React from "react";
import { Compass, Lightbulb, LockOpen, Sparkles } from "lucide-react";
import { HintTier, ProgressiveHint } from "../types";
import { MathText } from "./MathText";

interface ProgressiveHintPanelProps {
  hints: ProgressiveHint[];
  revealedTier: HintTier;
  disabled?: boolean;
  onRevealNext: () => void;
}

export const ProgressiveHintPanel: React.FC<ProgressiveHintPanelProps> = ({
  hints,
  revealedTier,
  disabled,
  onRevealNext
}) => {
  const currentRetainPct =
    revealedTier === 0 ? 100 : hints[revealedTier - 1]?.xpRetainPct ?? 40;

  return (
    <div className="rounded-2xl border border-amber-200/90 bg-gradient-to-br from-amber-50/90 via-white to-indigo-50/40 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <Compass className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
              La bàn tư duy — Gợi ý từng bước ({revealedTier}/3 tầng)
            </div>
            <div className="text-[11px] text-slate-500">
              Mở từng tầng gợi ý để tự tìm ra cách giải • Hiện giữ{" "}
              <strong className="text-indigo-700">{currentRetainPct}% XP</strong> khi làm đúng
            </div>
          </div>
        </div>

        {!disabled && revealedTier < 3 && (
          <button
            type="button"
            onClick={onRevealNext}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-sm transition"
          >
            <LockOpen className="w-3.5 h-3.5" />
            {revealedTier === 0 ? "Mở Gợi ý Tầng 1" : `Mở tiếp Tầng ${revealedTier + 1}`}
          </button>
        )}
      </div>

      {/* 3-tier progress pills */}
      <div className="grid grid-cols-3 gap-2">
        {hints.map((h) => {
          const unlocked = revealedTier >= h.tier;
          return (
            <div
              key={h.tier}
              className={`rounded-xl px-3 py-1.5 border text-[11px] font-bold flex items-center justify-between transition ${
                unlocked
                  ? "bg-amber-100/80 border-amber-300 text-amber-900"
                  : "bg-white/70 border-slate-200 text-slate-400"
              }`}
            >
              <span className="truncate">Tầng {h.tier}</span>
              <span className="shrink-0">{h.xpRetainPct}% XP</span>
            </div>
          );
        })}
      </div>

      {/* Revealed hints */}
      {revealedTier > 0 ? (
        <div className="space-y-2.5 pt-1">
          {hints.slice(0, revealedTier).map((h) => (
            <div
              key={h.tier}
              className="rounded-xl bg-white border border-amber-200/80 p-3.5 space-y-1 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-amber-800 inline-flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  {h.title}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                  {h.badge}
                </span>
              </div>
              <div className="text-xs text-slate-700 leading-relaxed">
                <MathText text={h.content} />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl bg-white/80 border border-dashed border-amber-200 px-3.5 py-2.5 text-xs text-slate-600 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
          <span>
            Gặp bài khó? Hãy bấm <strong>Mở Gợi ý Tầng 1</strong> để xem công thức trọng tâm trước, tránh xem ngay đáp án!
          </span>
        </div>
      )}
    </div>
  );
};
