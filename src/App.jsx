import React, { useState, useEffect } from "react";
import { MultiplayerProvider, Lobby, useSocket } from "./components/multiplayer/Multiplayer.jsx";
import { C, FONT, GlobalStyle, Pill, Btn, iconBtn, Header } from "./components/shared/UI.jsx";
import { ChevronRight } from "lucide-react";

import MimeTabou from "./games/mime/MimeApp.jsx"; // We will fix the export
import Codenames from "./games/codenames/CodenamesApp.jsx"; // We will fix the export
import Undercover from "./games/undercover/UndercoverApp.jsx"; // We will fix the export

function Hub({ onPick }) {
  const games = [
    { id: "mime", emoji: "🎭", name: "Mime & Tabou", accent: C.lime,
      tag: "Mime ou décris sans dire les mots interdits", players: "4+ · 2 équipes" },
    { id: "codenames", emoji: "🕵️", name: "Codenames", accent: C.cyan,
      tag: "Grille 5×5, deux équipes, un assassin", players: "4+ · 2 équipes" },
    { id: "undercover", emoji: "😈", name: "Undercover", accent: C.pink,
      tag: "Trouve l'imposteur au mot presque pareil", players: "4–20 joueurs" },
  ];
  return (
    <div className="slideUp" style={{ textAlign: "center" }}>
      <div className="floatY" style={{ fontSize: 64, marginTop: 14 }}>🎉</div>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, color: C.ink, letterSpacing: -1, lineHeight: 1 }}>
        FÊTE<span style={{ color: C.amber }}>BOX</span>
      </div>
      <p style={{ color: C.sub, marginTop: 10, fontSize: 15 }}>Une boîte, plusieurs jeux. Choisis et c'est parti. 👇</p>

      <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 26 }}>
        {games.map((g) => (
          <button key={g.id} className="tap" onClick={() => onPick(g.id)} style={{
            textAlign: "left", cursor: "pointer", border: `2px solid ${g.accent}`, borderRadius: 24,
            background: `linear-gradient(150deg, ${g.accent}1f, ${C.card})`, padding: 18,
            display: "flex", alignItems: "center", gap: 16, boxShadow: `0 10px 26px ${g.accent}22`,
          }}>
            <div style={{ fontSize: 44, lineHeight: 1 }}>{g.emoji}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 21, color: C.ink }}>{g.name}</div>
              <div style={{ color: C.sub, fontSize: 13.5, marginTop: 2, lineHeight: 1.3 }}>{g.tag}</div>
              <div style={{ marginTop: 8 }}><Pill color={g.accent}>{g.players}</Pill></div>
            </div>
            <ChevronRight size={24} color={g.accent} />
          </button>
        ))}
      </div>
      <p style={{ color: C.sub, fontSize: 12, marginTop: 26, opacity: .7 }}>
        Tous les jeux se jouent en se passant un seul téléphone. 📱
      </p>
    </div>
  );
}

function GameRouter() {
  const { room, setGameForRoom } = useSocket();
  const [game, setGame] = useState("lobby");

  useEffect(() => {
    const handleGameChange = (e) => setGame(e.detail);
    window.addEventListener('game_changed', handleGameChange);
    return () => window.removeEventListener('game_changed', handleGameChange);
  }, []);

  const handlePickGame = (g) => {
    setGame(g);
    setGameForRoom(g);
  };

  return (
    <div style={{ minHeight: "100vh", width: "100%", display: "flex", justifyContent: "center",
      background: `radial-gradient(120% 80% at 50% -10%, ${C.bg3} 0%, ${C.bg2} 40%, ${C.bg1} 100%)`, fontFamily: FONT }}>
      <GlobalStyle />
      <div style={{ width: "100%", maxWidth: 460, padding: "26px 18px 40px", position: "relative" }}>
        {game === "lobby" && <Lobby onStart={() => handlePickGame("hub")} />}
        {game === "hub" && <Hub onPick={handlePickGame} />}
        {game === "mime" && <MimeTabou onExit={() => handlePickGame("hub")} />}
        {game === "codenames" && <Codenames onExit={() => handlePickGame("hub")} />}
        {game === "undercover" && <Undercover onExit={() => handlePickGame("hub")} />}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <MultiplayerProvider>
      <GameRouter />
    </MultiplayerProvider>
  );
}
