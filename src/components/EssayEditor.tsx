import React, { useRef } from "react";

interface EssayEditorProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

const MATH_SYMBOLS = [
  "√", "²", "³", "π", "≤", "≥", "≠", "±", "×", "÷", "∠", "△", "°", "∈", "⇒", "⇔", "a/b"
];

export const EssayEditor: React.FC<EssayEditorProps> = ({
  value,
  onChange,
  placeholder = "Trình bày từng bước giải rõ ràng (ví dụ: Bước 1: Ta có..., Bước 2: Suy ra..., Kết luận: ...)",
  disabled = false
}) => {
  const ref = useRef<HTMLTextAreaElement | null>(null);

  const insertSymbol = (sym: string) => {
    const el = ref.current;
    if (!el || disabled) return;
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const next = value.slice(0, start) + sym + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + sym.length, start + sym.length);
    });
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
      <div className="flex flex-wrap items-center gap-1 px-3 py-2 bg-slate-50 border-b border-slate-200">
        <span className="text-[11px] font-semibold text-slate-500 mr-1.5">Ký hiệu Toán:</span>
        {MATH_SYMBOLS.map((sym) => (
          <button
            key={sym}
            type="button"
            disabled={disabled}
            onClick={() => insertSymbol(sym)}
            className="px-2 py-1 rounded-md bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700 transition"
          >
            {sym}
          </button>
        ))}
      </div>
      <textarea
        ref={ref}
        rows={6}
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full p-3.5 text-sm text-slate-800 focus:outline-none resize-y leading-relaxed"
      />
    </div>
  );
};
