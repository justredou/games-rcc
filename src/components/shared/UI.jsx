import React, { useMemo } from "react";
import { ArrowLeft } from "lucide-react";

export const C = {
  bg1: "#1a0b2e", bg2: "#2d1654", bg3: "#3a0f5c",
  ink: "#f5ecff", sub: "#b9a4e0",
  pink: "#ff3d81", lime: "#c6ff4a", cyan: "#2de2e6", amber: "#ffb627",
  card: "#241043", cardEdge: "#3d2168", danger: "#ff4d6d",
  red: "#ff4d6d", blue: "#2de2e6", neutral: "#cdb98a", assassin: "#160a26",
};
export const FONT = `'Baloo 2','Segoe UI Rounded','SF Pro Rounded',system-ui,-apple-system,sans-serif`;

export const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export function shade(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, (n >> 16) - 60), g = Math.max(0, ((n >> 8) & 255) - 60), b = Math.max(0, (n & 255) - 60);
  return `rgb(${r},${g},${b})`;
}

export function GlobalStyle() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&display=swap');
      * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
      @keyframes floatY { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }
      @keyframes pop { 0%{transform:scale(.6);opacity:0} 60%{transform:scale(1.08)} 100%{transform:scale(1);opacity:1} }
      @keyframes slideUp { from{transform:translateY(22px);opacity:0} to{transform:translateY(0);opacity:1} }
      @keyframes glow { 0%,100%{filter:drop-shadow(0 0 6px currentColor)} 50%{filter:drop-shadow(0 0 22px currentColor)} }
      @keyframes confettiFall { to { transform: translateY(115vh) rotate(720deg); opacity:.9 } }
      @keyframes flipIn { from{transform:rotateX(90deg);opacity:0} to{transform:rotateX(0);opacity:1} }
      @keyframes pulse2 { 0%,100%{transform:scale(1)} 50%{transform:scale(1.06)} }
      .pop{animation:pop .45s cubic-bezier(.2,.9,.3,1.3) both}
      .slideUp{animation:slideUp .4s ease both}
      .floatY{animation:floatY 4s ease-in-out infinite}
      .glow{animation:glow 2.4s ease-in-out infinite}
      .flipIn{animation:flipIn .35s ease both}
      .pulse2{animation:pulse2 1s ease-in-out infinite}
      .flip-inner{transition:transform .7s cubic-bezier(.2,.8,.2,1);transform-style:preserve-3d}
      .flip-inner.flipped{transform:rotateY(180deg)}
      .flip-face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}
      .flip-back{transform:rotateY(180deg)}
      .tap{transition:transform .12s ease}
      .tap:active{transform:scale(.94)}
      button:focus-visible{outline:3px solid ${C.amber};outline-offset:2px}
      @media (prefers-reduced-motion: reduce){ *{animation:none!important;transition:none!important} }
      ::-webkit-scrollbar{width:0;height:0}
    `}</style>
  );
}

export function Btn({ children, onClick, color = C.pink, disabled, ghost, full = true, style }) {
  return (
    <button onClick={onClick} disabled={disabled} className="tap" style={{
      width: full ? "100%" : "auto", border: ghost ? `2px solid ${color}` : "none",
      background: ghost ? "transparent" : color, color: ghost ? color : "#160a26",
      fontFamily: FONT, fontWeight: 800, fontSize: 17, padding: "16px 22px", borderRadius: 20,
      cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.4 : 1,
      boxShadow: ghost ? "none" : `0 8px 0 ${shade(color)}, 0 12px 22px rgba(0,0,0,.35)`,
      display: "flex", alignItems: "center", justifyContent: "center", gap: 10, ...style,
    }}>{children}</button>
  );
}

export function Pill({ children, color = C.sub }) {
  return <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase",
    color, border: `1.5px solid ${color}`, borderRadius: 999, padding: "5px 12px" }}>{children}</span>;
}

export function Header({ title, onBack, right }) {
  return (
    <div className="flex items-center justify-between" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
      {onBack ? <button onClick={onBack} className="tap" style={iconBtn()}><ArrowLeft size={20} /></button> : <div style={{ width: 44 }} />}
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 20, color: C.ink }}>{title}</div>
      <div style={{ width: 44, display: "flex", justifyContent: "flex-end" }}>{right}</div>
    </div>
  );
}

export function iconBtn(fg = C.ink) {
  return { width: 44, height: 44, borderRadius: 16, border: `1.5px solid ${C.cardEdge}`, background: C.card,
    color: fg, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" };
}

export function Field({ value, onChange, placeholder, color = C.cardEdge }) {
  return <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
    style={{ width: "100%", background: C.card, border: `1.5px solid ${color}`, color: C.ink,
      borderRadius: 14, padding: "13px 14px", fontFamily: FONT, fontSize: 16, outline: "none" }} />;
}

export function Confetti({ color }) {
  const bits = useMemo(() => Array.from({ length: 38 }, () => ({
    left: Math.random() * 100, delay: Math.random() * 0.6, dur: 1.6 + Math.random() * 1.4,
    size: 6 + Math.random() * 8, c: pick([color, C.amber, C.cyan, C.lime, C.pink]), r: Math.random() * 360,
  })), [color]);
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 5 }}>
      {bits.map((b, i) => <span key={i} style={{ position: "absolute", top: -20, left: `${b.left}%`,
        width: b.size, height: b.size * 0.5, background: b.c, borderRadius: 2, transform: `rotate(${b.r}deg)`,
        animation: `confettiFall ${b.dur}s ${b.delay}s ease-in forwards` }} />)}
    </div>
  );
}

export function Stepper({ label, value, set, step, min, max, unit, color }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: `${C.card}88`, padding: "12px 16px", borderRadius: 16, border: `1.5px solid ${C.cardEdge}` }}>
      <div style={{ fontWeight: 600, color: C.sub }}>{label}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <button onClick={() => set(Math.max(min, value - step))} className="tap" style={miniBtn(C.card, C.ink)}>-</button>
        <div style={{ fontWeight: 800, fontSize: 18, color, width: 40, textAlign: "center" }}>{value}{unit}</div>
        <button onClick={() => set(Math.min(max, value + step))} className="tap" style={miniBtn(C.card, C.ink)}>+</button>
      </div>
    </div>
  );
}

export function miniBtn(bg, fg) {
  return { width: 36, height: 36, borderRadius: 12, border: "none", background: bg, color: fg, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" };
}

export function ScorePanel({ name, score, color, active }) {
  return (
    <div style={{ flex: 1, padding: 12, borderRadius: 16, background: active ? color : C.card, color: active ? "#000" : C.ink, border: `2px solid ${active ? color : C.cardEdge}`, transition: "all .3s ease", textAlign: "center" }}>
      <div style={{ fontSize: 13, fontWeight: 700, opacity: active ? .8 : .6, textTransform: "uppercase", letterSpacing: 1 }}>{name}</div>
      <div style={{ fontSize: 32, fontWeight: 800, lineHeight: 1.1 }}>{score}</div>
    </div>
  );
}
