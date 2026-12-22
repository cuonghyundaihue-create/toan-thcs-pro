import React from "react";

interface GeometryDiagramProps {
  diagramId?: string;
  className?: string;
}

export const GeometryDiagram: React.FC<GeometryDiagramProps> = ({ diagramId, className = "" }) => {
  if (!diagramId) return null;

  return (
    <div className={`rounded-xl border border-slate-200 bg-white p-3 flex items-center justify-center ${className}`}>
      {diagramId === "number-line" && (
        <svg viewBox="0 0 360 80" className="w-full max-w-sm h-auto">
          <line x1="20" y1="42" x2="340" y2="42" stroke="#334155" strokeWidth="2.2" />
          <polygon points="340,42 330,37 330,47" fill="#334155" />
          {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((n, i) => {
            const x = 44 + i * 34;
            return (
              <g key={n}>
                <line x1={x} y1="35" x2={x} y2="49" stroke={n === 0 ? "#4f46e5" : "#475569"} strokeWidth={n === 0 ? 2.6 : 1.6} />
                <text x={x} y="66" textAnchor="middle" fontSize="12" fontWeight={n === 0 ? "700" : "500"} fill={n === 0 ? "#4f46e5" : "#334155"}>
                  {n}
                </text>
              </g>
            );
          })}
          <circle cx={44 + 6 * 34} cy="42" r="5" fill="#10b981" />
          <circle cx={44 + 2 * 34} cy="42" r="5" fill="#f43f5e" />
          <text x={44 + 2 * 34} y="24" textAnchor="middle" fontSize="11" fill="#f43f5e" fontWeight="600">A (-2)</text>
          <text x={44 + 6 * 34} y="24" textAnchor="middle" fontSize="11" fill="#10b981" fontWeight="600">B (2)</text>
        </svg>
      )}

      {diagramId === "geometry-basic" && (
        <svg viewBox="0 0 340 120" className="w-full max-w-sm h-auto">
          <polygon points="75,25 245,25 290,95 35,95" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
          <line x1="75" y1="25" x2="75" y2="95" stroke="#10b981" strokeWidth="2" strokeDasharray="4 4" />
          <rect x="75" y="83" width="12" height="12" fill="none" stroke="#10b981" strokeWidth="1.6" />
          <text x="160" y="19" textAnchor="middle" fontSize="12" fontWeight="600" fill="#4f46e5">đáy nhỏ a</text>
          <text x="162" y="112" textAnchor="middle" fontSize="12" fontWeight="600" fill="#4f46e5">đáy lớn b</text>
          <text x="86" y="65" fontSize="12" fontWeight="700" fill="#059669">h</text>
        </svg>
      )}

      {diagramId === "parallel-lines" && (
        <svg viewBox="0 0 340 135" className="w-full max-w-sm h-auto">
          <line x1="25" y1="40" x2="315" y2="40" stroke="#4f46e5" strokeWidth="2.4" />
          <line x1="25" y1="100" x2="315" y2="100" stroke="#4f46e5" strokeWidth="2.4" />
          <line x1="110" y1="12" x2="230" y2="128" stroke="#0f172a" strokeWidth="2.2" />
          <text x="32" y="32" fontSize="12" fontWeight="700" fill="#4f46e5">a</text>
          <text x="32" y="92" fontSize="12" fontWeight="700" fill="#4f46e5">b (a // b)</text>
          <text x="234" y="125" fontSize="12" fontWeight="700" fill="#0f172a">c</text>
          <circle cx="139" cy="40" r="4" fill="#ef4444" />
          <circle cx="201" cy="100" r="4" fill="#10b981" />
          <text x="155" y="34" fontSize="11" fontWeight="600" fill="#ef4444">A₁</text>
          <text x="176" y="93" fontSize="11" fontWeight="600" fill="#059669">B₂</text>
        </svg>
      )}

      {diagramId === "triangle-basic" && (
        <svg viewBox="0 0 300 140" className="w-full max-w-xs h-auto">
          <polygon points="150,18 55,118 245,118" fill="#f0fdf4" stroke="#059669" strokeWidth="2.2" />
          <line x1="150" y1="18" x2="150" y2="118" stroke="#6366f1" strokeWidth="1.8" strokeDasharray="4 4" />
          <text x="150" y="13" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">A</text>
          <text x="42" y="126" fontSize="13" fontWeight="700" fill="#0f172a">B</text>
          <text x="252" y="126" fontSize="13" fontWeight="700" fill="#0f172a">C</text>
          <text x="150" y="134" textAnchor="middle" fontSize="11" fontWeight="600" fill="#4f46e5">M</text>
          <circle cx="150" cy="85" r="4" fill="#f59e0b" />
          <text x="160" y="88" fontSize="11" fontWeight="700" fill="#d97706">G</text>
        </svg>
      )}

      {diagramId === "linear-graph" && (
        <svg viewBox="0 0 280 155" className="w-full max-w-xs h-auto">
          <line x1="25" y1="95" x2="255" y2="95" stroke="#64748b" strokeWidth="1.8" />
          <line x1="110" y1="15" x2="110" y2="145" stroke="#64748b" strokeWidth="1.8" />
          <polygon points="255,95 247,91 247,99" fill="#64748b" />
          <polygon points="110,15 106,23 114,23" fill="#64748b" />
          <line x1="45" y1="140" x2="225" y2="25" stroke="#4f46e5" strokeWidth="2.6" />
          <circle cx="110" cy="98" r="3.5" fill="#0f172a" />
          <circle cx="110" cy="60" r="4" fill="#10b981" />
          <circle cx="170" cy="95" r="4" fill="#ef4444" />
          <text x="248" y="87" fontSize="11" fontWeight="700" fill="#475569">x</text>
          <text x="118" y="24" fontSize="11" fontWeight="700" fill="#475569">y</text>
          <text x="180" y="38" fontSize="11" fontWeight="700" fill="#4f46e5">y = ax + b</text>
          <text x="98" y="109" fontSize="11" fill="#475569">O</text>
        </svg>
      )}

      {diagramId === "thales" && (
        <svg viewBox="0 0 300 145" className="w-full max-w-xs h-auto">
          <polygon points="150,18 45,124 255,124" fill="#eff6ff" stroke="#2563eb" strokeWidth="2.2" />
          <line x1="102" y1="66" x2="198" y2="66" stroke="#ef4444" strokeWidth="2.4" />
          <text x="150" y="13" textAnchor="middle" fontSize="13" fontWeight="700">A</text>
          <text x="33" y="130" fontSize="13" fontWeight="700">B</text>
          <text x="260" y="130" fontSize="13" fontWeight="700">C</text>
          <text x="86" y="66" fontSize="12" fontWeight="700" fill="#dc2626">M</text>
          <text x="206" y="66" fontSize="12" fontWeight="700" fill="#dc2626">N</text>
          <text x="150" y="84" textAnchor="middle" fontSize="11" fontWeight="600" fill="#dc2626">MN // BC</text>
        </svg>
      )}

      {diagramId === "right-triangle" && (
        <svg viewBox="0 0 300 145" className="w-full max-w-xs h-auto">
          <polygon points="65,24 65,120 245,120" fill="#fef3c7" stroke="#d97706" strokeWidth="2.3" />
          <rect x="65" y="104" width="16" height="16" fill="none" stroke="#d97706" strokeWidth="1.8" />
          <text x="53" y="126" fontSize="13" fontWeight="700">A</text>
          <text x="55" y="22" fontSize="13" fontWeight="700">B</text>
          <text x="252" y="126" fontSize="13" fontWeight="700">C</text>
          <text x="48" y="76" fontSize="12" fontWeight="600" fill="#b45309">c</text>
          <text x="155" y="136" fontSize="12" fontWeight="600" fill="#b45309">b</text>
          <text x="166" y="66" fontSize="12" fontWeight="600" fill="#b45309">a</text>
        </svg>
      )}

      {diagramId === "parabola" && (
        <svg viewBox="0 0 280 155" className="w-full max-w-xs h-auto">
          <line x1="25" y1="125" x2="255" y2="125" stroke="#64748b" strokeWidth="1.6" />
          <line x1="140" y1="15" x2="140" y2="145" stroke="#64748b" strokeWidth="1.6" />
          <path d="M 60 22 Q 140 228 220 22" fill="none" stroke="#4f46e5" strokeWidth="2.6" />
          <circle cx="140" cy="125" r="4" fill="#ef4444" />
          <text x="148" y="138" fontSize="11" fill="#475569">O(0;0)</text>
          <text x="195" y="34" fontSize="12" fontWeight="700" fill="#4f46e5">y = ax²</text>
        </svg>
      )}

      {diagramId === "circle-inscribed" && (
        <svg viewBox="0 0 260 150" className="w-full max-w-xs h-auto">
          <circle cx="130" cy="75" r="56" fill="#eef2ff" stroke="#4f46e5" strokeWidth="2.2" />
          <circle cx="130" cy="75" r="3.5" fill="#0f172a" />
          <line x1="130" y1="75" x2="86" y2="109" stroke="#f59e0b" strokeWidth="2" />
          <line x1="130" y1="75" x2="174" y2="109" stroke="#f59e0b" strokeWidth="2" />
          <line x1="130" y1="19" x2="86" y2="109" stroke="#10b981" strokeWidth="2" />
          <line x1="130" y1="19" x2="174" y2="109" stroke="#10b981" strokeWidth="2" />
          <text x="130" y="14" textAnchor="middle" fontSize="12" fontWeight="700">C</text>
          <text x="72" y="118" fontSize="12" fontWeight="700">A</text>
          <text x="180" y="118" fontSize="12" fontWeight="700">B</text>
          <text x="137" y="74" fontSize="11" fontWeight="700">O</text>
        </svg>
      )}
    </div>
  );
};
