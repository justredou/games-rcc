import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Play, ArrowLeft, ArrowRight, ChevronRight, Plus, Minus, X, Check, RotateCcw,
  Users, Timer, Trophy, Shuffle, Hand, Eye, EyeOff, Skull, Ghost, Settings2,
  Vote, Sparkles, SkipForward, Drama, Grid3x3, Crown, Flag, Pause, Lightbulb,
} from "lucide-react";
import { useSocket } from "../../components/multiplayer/Multiplayer.jsx";

/* ============================================================
   MARQUE COMMUNE  —  "Soirée néon"
   ============================================================ */
const C = {
  bg1: "#1a0b2e", bg2: "#2d1654", bg3: "#3a0f5c",
  ink: "#f5ecff", sub: "#b9a4e0",
  pink: "#ff3d81", lime: "#c6ff4a", cyan: "#2de2e6", amber: "#ffb627",
  card: "#241043", cardEdge: "#3d2168", danger: "#ff4d6d",
  red: "#ff4d6d", blue: "#2de2e6", neutral: "#cdb98a", assassin: "#160a26",
};
const FONT = `'Baloo 2','Segoe UI Rounded','SF Pro Rounded',system-ui,-apple-system,sans-serif`;

const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
function shade(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, (n >> 16) - 60), g = Math.max(0, ((n >> 8) & 255) - 60), b = Math.max(0, (n & 255) - 60);
  return `rgb(${r},${g},${b})`;
}

/* ============================================================
   STYLES GLOBAUX
   ============================================================ */
function GlobalStyle() {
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

/* ============================================================
   PRIMITIVES UI PARTAGÉS
   ============================================================ */
function Btn({ children, onClick, color = C.pink, disabled, ghost, full = true, style }) {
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
function Pill({ children, color = C.sub }) {
  return <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase",
    color, border: `1.5px solid ${color}`, borderRadius: 999, padding: "5px 12px" }}>{children}</span>;
}
function Header({ title, onBack, right }) {
  return (
    <div className="flex items-center justify-between" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
      {onBack ? <button onClick={onBack} className="tap" style={iconBtn()}><ArrowLeft size={20} /></button> : <div style={{ width: 44 }} />}
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 20, color: C.ink }}>{title}</div>
      <div style={{ width: 44, display: "flex", justifyContent: "flex-end" }}>{right}</div>
    </div>
  );
}
function iconBtn(fg = C.ink) {
  return { width: 44, height: 44, borderRadius: 16, border: `1.5px solid ${C.cardEdge}`, background: C.card,
    color: fg, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" };
}
function Field({ value, onChange, placeholder, color = C.cardEdge }) {
  return <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
    style={{ width: "100%", background: C.card, border: `1.5px solid ${color}`, color: C.ink,
      borderRadius: 14, padding: "13px 14px", fontFamily: FONT, fontSize: 16, outline: "none" }} />;
}
function Confetti({ color }) {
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

/* ============================================================
   APP  —  HUB
   ============================================================ */
function GameApp() {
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

export default Codenames;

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

/* ============================================================
   JEU 1  —  MIME & TABOU
   ============================================================ */
const MT_CARDS = [
  { word: "Pizza", taboo: ["Italie", "Fromage", "Pâte", "Tomate"] },
  { word: "Plage", taboo: ["Sable", "Mer", "Soleil", "Vacances"] },
  { word: "Avion", taboo: ["Voler", "Aéroport", "Ciel", "Ailes"] },
  { word: "Footballeur", taboo: ["Ballon", "But", "Stade", "Équipe"] },
  { word: "Sorcière", taboo: ["Balai", "Magie", "Chapeau", "Potion"] },
  { word: "Dentiste", taboo: ["Dents", "Bouche", "Carie", "Brosse"] },
  { word: "Anniversaire", taboo: ["Gâteau", "Bougie", "Cadeau", "Fête"] },
  { word: "Vampire", taboo: ["Sang", "Dents", "Nuit", "Cercueil"] },
  { word: "Selfie", taboo: ["Photo", "Téléphone", "Visage", "Bras"] },
  { word: "Pingouin", taboo: ["Banquise", "Froid", "Oiseau", "Noir"] },
  { word: "Guitare", taboo: ["Cordes", "Musique", "Jouer", "Rock"] },
  { word: "Pompier", taboo: ["Feu", "Eau", "Camion", "Échelle"] },
  { word: "Crêpe", taboo: ["Sucre", "Nutella", "Poêle", "Chandeleur"] },
  { word: "Astronaute", taboo: ["Espace", "Fusée", "Lune", "Combinaison"] },
  { word: "Mariage", taboo: ["Robe", "Bague", "Église", "Amour"] },
  { word: "Zombie", taboo: ["Mort", "Cerveau", "Marcher", "Horreur"] },
  { word: "Parapluie", taboo: ["Pluie", "Ouvrir", "Eau", "Protéger"] },
  { word: "Détective", taboo: ["Enquête", "Loupe", "Crime", "Indice"] },
  { word: "Glace", taboo: ["Froid", "Cornet", "Dessert", "Vanille"] },
  { word: "Robot", taboo: ["Métal", "Machine", "Bip", "Humain"] },
  { word: "Boxeur", taboo: ["Gants", "Ring", "Coup", "Combat"] },
  { word: "Caméléon", taboo: ["Couleur", "Lézard", "Changer", "Langue"] },
  { word: "Cinéma", taboo: ["Film", "Écran", "Popcorn", "Salle"] },
  { word: "Aspirateur", taboo: ["Poussière", "Ménage", "Nettoyer", "Bruit"] },
  { word: "Pirate", taboo: ["Bateau", "Trésor", "Mer", "Œil"] },
  { word: "Toboggan", taboo: ["Glisser", "Parc", "Enfant", "Échelle"] },
  { word: "Banane", taboo: ["Jaune", "Fruit", "Singe", "Peau"] },
  { word: "Pyramide", taboo: ["Égypte", "Pierre", "Pharaon", "Triangle"] },
  { word: "Chef cuisinier", taboo: ["Cuisine", "Toque", "Plat", "Restaurant"] },
  { word: "Skateboard", taboo: ["Roues", "Planche", "Rampe", "Glisser"] },
  { word: "Licorne", taboo: ["Corne", "Cheval", "Magique", "Arc-en-ciel"] },
  { word: "Hôpital", taboo: ["Médecin", "Malade", "Lit", "Urgence"] },
  { word: "Fantôme", taboo: ["Blanc", "Peur", "Mort", "Maison"] },
  { word: "Saxophone", taboo: ["Jazz", "Souffler", "Cuivre", "Musique"] },
  { word: "Bibliothèque", taboo: ["Livres", "Silence", "Lire", "Étagère"] },
  { word: "Kangourou", taboo: ["Australie", "Poche", "Saut", "Bébé"] },
  { word: "Réveil", taboo: ["Sonner", "Matin", "Heure", "Dormir"] },
  { word: "Ninja", taboo: ["Japon", "Noir", "Discret", "Épée"] },
  { word: "Volcan", taboo: ["Lave", "Éruption", "Montagne", "Feu"] },
  { word: "Carnaval", taboo: ["Déguisement", "Masque", "Fête", "Défilé"] },
  { word: "Escargot", taboo: ["Lent", "Coquille", "Bave", "Jardin"] },
  { word: "Magicien", taboo: ["Tour", "Lapin", "Chapeau", "Carte"] },
  { word: "Trampoline", taboo: ["Sauter", "Rebondir", "Élastique", "Jardin"] },
  { word: "Boulanger", taboo: ["Pain", "Four", "Farine", "Baguette"] },
  { word: "Méduse", taboo: ["Mer", "Piquer", "Transparent", "Tentacules"] },
  { word: "Karaoké", taboo: ["Chanter", "Micro", "Paroles", "Écran"] },
  { word: "Cactus", taboo: ["Désert", "Piquant", "Plante", "Vert"] },
  { word: "Château", taboo: ["Roi", "Pierre", "Tour", "Pont-levis"] },
  { word: "Tornade", taboo: ["Vent", "Tourner", "Tempête", "Détruire"] },
  { word: "Photographe", taboo: ["Appareil", "Photo", "Cliché", "Objectif"] },
  { word: "Hamburger", taboo: ["Steak", "Pain", "Fast-food", "Frites"] },
  { word: "Sirène", taboo: ["Queue", "Mer", "Chanter", "Poisson"] },
  { word: "Montagnes russes", taboo: ["Parc", "Wagon", "Vitesse", "Peur"] },
  { word: "Jardinier", taboo: ["Plantes", "Fleurs", "Arroser", "Terre"] },
  { word: "Tatouage", taboo: ["Encre", "Peau", "Aiguille", "Dessin"] },
  { word: "Dragon", taboo: ["Feu", "Ailes", "Écailles", "Légende"] },
  { word: "Coiffeur", taboo: ["Cheveux", "Ciseaux", "Couper", "Salon"] },
  { word: "Spaghetti", taboo: ["Pâtes", "Sauce", "Italie", "Fourchette"] },
  { word: "Aquarium", taboo: ["Poisson", "Eau", "Verre", "Bulles"] },
  { word: "Marathon", taboo: ["Courir", "Km", "Fatigue", "Médaille"] },
  { word: "Épouvantail", taboo: ["Champ", "Oiseaux", "Paille", "Chapeau"] },
  { word: "Clown", taboo: ["Cirque", "Nez", "Rire", "Maquillage"] },
  { word: "Igloo", taboo: ["Glace", "Esquimau", "Froid", "Maison"] },
  { word: "DJ", taboo: ["Musique", "Platine", "Soirée", "Mixer"] },
];

function MimeTabou({ onExit }) {
  const [step, setStep] = useState("setup"); // setup, ready, play, round, win
  const [sub, setSub] = useState("tabou");   // 'mime' | 'tabou'
  const [teams, setTeams] = useState(["Équipe Citron", "Équipe Cyan"]);
  const [duration, setDuration] = useState(60);
  const [target, setTarget] = useState(15);
  const [scores, setScores] = useState([0, 0]);
  const [turn, setTurn] = useState(0);       // index équipe active
  const [deck, setDeck] = useState([]);
  const [card, setCard] = useState(null);
  const [timeLeft, setTimeLeft] = useState(60);
  const [running, setRunning] = useState(false);
  const [roundGains, setRoundGains] = useState(0);

  function draw(curDeck) {
    let d = curDeck;
    if (d.length === 0) d = shuffle(MT_CARDS);
    const [next, ...rest] = d;
    setDeck(rest); setCard(next);
  }
  function beginRound() {
    setTimeLeft(duration); setRoundGains(0);
    const d = deck.length ? deck : shuffle(MT_CARDS);
    draw(d); setRunning(true); setStep("play");
  }
  // chrono
  useEffect(() => {
    if (!running) return;
    if (timeLeft <= 0) { setRunning(false); endRound(); return; }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [running, timeLeft]);

  function guessed() {
    setScores((s) => s.map((v, i) => i === turn ? v + 1 : v));
    setRoundGains((g) => g + 1);
    draw(deck);
  }
  function skip() { draw(deck); }
  function endRound() {
    setRunning(false);
    setStep("round");
  }
  function nextTurn() {
    const reached = scores[turn] >= target;
    if (reached) { setStep("win"); return; }
    setTurn((t) => (t + 1) % 2);
    setStep("ready");
  }
  function resetAll() {
    setScores([0, 0]); setTurn(0); setDeck(shuffle(MT_CARDS)); setStep("setup");
  }

  /* ---- SETUP ---- */
  if (step === "setup") {
    return (
      <div className="slideUp">
        <Header title="Mime & Tabou" onBack={onExit} />
        <div style={{ fontFamily: FONT, fontWeight: 800, color: C.ink, marginBottom: 10 }}>Comment on joue ?</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 22 }}>
          {[
            { id: "mime", icon: Drama, t: "Mime", d: "Aucun son ! Fais deviner en gestes." },
            { id: "tabou", icon: EyeOff, t: "Tabou", d: "Décris le mot sans dire les interdits." },
          ].map(({ id, icon: Icon, t, d }) => {
            const active = sub === id;
            return (
              <button key={id} className="tap" onClick={() => setSub(id)} style={{
                textAlign: "left", padding: 16, borderRadius: 18, cursor: "pointer",
                background: active ? C.lime : C.card, border: `2px solid ${active ? C.lime : C.cardEdge}`,
                color: active ? "#160a26" : C.ink, boxShadow: active ? `0 8px 22px ${C.lime}44` : "none",
              }}>
                <Icon size={22} /><div style={{ fontFamily: FONT, fontWeight: 800, marginTop: 6 }}>{t}</div>
                <div style={{ fontSize: 12, opacity: .8, marginTop: 2 }}>{d}</div>
              </button>
            );
          })}
        </div>

        <div style={{ fontFamily: FONT, fontWeight: 800, color: C.ink, marginBottom: 10 }}>Les deux équipes</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 22 }}>
          {teams.map((t, i) => (
            <Field key={i} value={t} onChange={(v) => setTeams((ts) => ts.map((x, j) => j === i ? v : x))}
              placeholder={`Nom de l'équipe ${i + 1}`} color={i === 0 ? C.lime : C.cyan} />
          ))}
        </div>

        <Stepper label="Temps par tour" value={duration} set={setDuration} step={15} min={30} max={120} unit="s" color={C.amber} />
        <div style={{ height: 12 }} />
        <Stepper label="Score à atteindre" value={target} set={setTarget} step={5} min={5} max={40} unit="pts" color={C.pink} />

        <div style={{ marginTop: 22 }}>
          <Btn color={C.lime} onClick={() => { setScores([0, 0]); setTurn(0); setDeck(shuffle(MT_CARDS)); setStep("ready"); }}>
            <Play size={20} /> Commencer
          </Btn>
        </div>
      </div>
    );
  }

  /* ---- READY (passe le tel) ---- */
  if (step === "ready") {
    const col = turn === 0 ? C.lime : C.cyan;
    return (
      <div className="slideUp" style={{ textAlign: "center", paddingTop: 10 }}>
        <Header title="À vous de jouer" onBack={() => setStep("setup")} />
        <div className="pop" style={{ background: `linear-gradient(150deg, ${col}22, ${C.card})`, border: `2px solid ${col}`,
          borderRadius: 28, padding: 30, marginTop: 10 }}>
          <Pill color={col}>{sub === "mime" ? "À mimer" : "À décrire"}</Pill>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 28, color: C.ink, margin: "16px 0 6px" }}>{teams[turn]}</div>
          <p style={{ color: C.sub, fontSize: 14 }}>
            Une seule personne tient le téléphone et fait deviner. Les autres devinent à voix haute.
            {sub === "mime" ? " Interdit de parler ! 🤐" : " Interdit de dire les mots tabous ! 🚫"}
          </p>
          <div style={{ marginTop: 18 }}>
            <Btn color={col} onClick={beginRound}><Timer size={20} /> Lancer le chrono ({duration}s)</Btn>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
          <ScorePanel name={teams[0]} score={scores[0]} color={C.lime} active={turn === 0} />
          <ScorePanel name={teams[1]} score={scores[1]} color={C.cyan} active={turn === 1} />
        </div>
      </div>
    );
  }

  /* ---- PLAY ---- */
  if (step === "play" && card) {
    const col = turn === 0 ? C.lime : C.cyan;
    const low = timeLeft <= 10;
    return (
      <div className="slideUp">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <Pill color={col}>{teams[turn]}</Pill>
          <div className={low ? "pulse2" : ""} style={{ display: "flex", alignItems: "center", gap: 8,
            fontFamily: FONT, fontWeight: 800, fontSize: 28, color: low ? C.danger : C.ink }}>
            <Timer size={22} /> {timeLeft}s
          </div>
          <Pill color={C.amber}>+{roundGains}</Pill>
        </div>

        <div key={card.word} className="flipIn" style={{ background: `linear-gradient(160deg, ${C.bg3}, ${C.card})`,
          border: `2px solid ${col}`, borderRadius: 26, padding: "30px 20px", textAlign: "center", minHeight: 280,
          display: "flex", flexDirection: "column", justifyContent: "center", boxShadow: `0 16px 40px ${col}22` }}>
          {sub === "mime" && <Drama size={34} color={col} style={{ margin: "0 auto 10px" }} />}
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: C.ink, lineHeight: 1.05 }}>{card.word}</div>
          {sub === "tabou" && (
            <div style={{ marginTop: 18 }}>
              <div style={{ fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase", color: C.danger, marginBottom: 8 }}>Interdit de dire</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
                {card.taboo.map((w) => (
                  <span key={w} style={{ background: `${C.danger}1f`, border: `1.5px solid ${C.danger}`, color: C.ink,
                    borderRadius: 10, padding: "7px 12px", fontWeight: 700, fontSize: 14 }}>{w}</span>
                ))}
              </div>
            </div>
          )}
          {sub === "mime" && <p style={{ color: C.sub, marginTop: 14, fontSize: 13 }}>Aucun mot, aucun son. Juste des gestes ! 🙅</p>}
        </div>

        <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
          <Btn color={C.cardEdge} onClick={skip} style={{ flex: 1 }}><SkipForward size={20} /> Passer</Btn>
          <Btn color={col} onClick={guessed} style={{ flex: 2 }}><Check size={22} /> Deviné !</Btn>
        </div>
        <button className="tap" onClick={endRound} style={{ ...iconBtn(C.sub), width: "100%", marginTop: 10, borderRadius: 16, gap: 8 }}>
          <Pause size={18} /> Arrêter le tour
        </button>
      </div>
    );
  }

  /* ---- ROUND END ---- */
  if (step === "round") {
    const col = turn === 0 ? C.lime : C.cyan;
    return (
      <div className="slideUp" style={{ textAlign: "center", paddingTop: 20 }}>
        <div className="pop" style={{ fontSize: 60 }}>⏱️</div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 26, color: C.ink }}>Temps écoulé !</div>
        <p style={{ color: C.sub, marginTop: 6 }}><b style={{ color: col }}>{teams[turn]}</b> a marqué <b style={{ color: C.ink }}>{roundGains}</b> point{roundGains > 1 ? "s" : ""} ce tour.</p>
        <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
          <ScorePanel name={teams[0]} score={scores[0]} color={C.lime} active={turn === 0} />
          <ScorePanel name={teams[1]} score={scores[1]} color={C.cyan} active={turn === 1} />
        </div>
        <div style={{ marginTop: 22 }}>
          <Btn color={C.amber} onClick={nextTurn}>
            {scores[turn] >= target ? <><Trophy size={20} /> Voir le gagnant</> : <>Au tour de {teams[(turn + 1) % 2]} <ArrowRight size={20} /></>}
          </Btn>
        </div>
      </div>
    );
  }

  /* ---- WIN ---- */
  if (step === "win") {
    const winner = scores[0] >= scores[1] ? 0 : 1;
    const col = winner === 0 ? C.lime : C.cyan;
    return (
      <div className="slideUp" style={{ textAlign: "center", paddingTop: 30, position: "relative" }}>
        <Confetti color={col} />
        <div className="pop" style={{ fontSize: 72 }}>🏆</div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: col, marginTop: 4 }}>{teams[winner]} gagne !</div>
        <p style={{ color: C.sub, marginTop: 6 }}>{scores[winner]} à {scores[(winner + 1) % 2]}. Belle perf. 👏</p>
        <div style={{ marginTop: 26, display: "flex", flexDirection: "column", gap: 10 }}>
          <Btn color={C.lime} onClick={resetAll}><RotateCcw size={20} /> Rejouer</Btn>
          <Btn color={C.cyan} ghost onClick={onExit}>Retour au menu</Btn>
        </div>
      </div>
    );
  }
  return null;
}

function Stepper({ label, value, set, step, min, max, unit, color }) {
  return (
    <div style={{ background: C.card, border: `1.5px solid ${C.cardEdge}`, borderRadius: 16, padding: "12px 14px",
      display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <span style={{ color: C.ink, fontFamily: FONT, fontWeight: 700 }}>{label}</span>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <button className="tap" onClick={() => set(Math.max(min, value - step))} style={miniBtn(C.cardEdge, C.sub)}><Minus size={16} /></button>
        <span style={{ minWidth: 64, textAlign: "center", fontFamily: FONT, fontWeight: 800, color, fontSize: 18 }}>{value} {unit}</span>
        <button className="tap" onClick={() => set(Math.min(max, value + step))} style={miniBtn(color, "#160a26")}><Plus size={16} /></button>
      </div>
    </div>
  );
}
function miniBtn(bg, fg) { return { width: 36, height: 36, borderRadius: 12, border: "none", background: bg, color: fg, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }; }
function ScorePanel({ name, score, color, active }) {
  return (
    <div style={{ flex: 1, background: active ? `${color}1f` : C.card, border: `1.5px solid ${active ? color : C.cardEdge}`,
      borderRadius: 16, padding: 14, textAlign: "center" }}>
      <div style={{ color, fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: .5,
        whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{name}</div>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: C.ink, marginTop: 2 }}>{score}</div>
    </div>
  );
}

/* ============================================================
   JEU 2  —  CODENAMES
   ============================================================ */
const CN_WORDS = [
  "Avocat","Banque","Étoile","Glace","Souris","Pierre","Tour","Carte","Pied","Feu",
  "Note","Mine","Bureau","Bouton","Vague","Fil","Lune","Soleil","Vent","Robot",
  "Géant","Plage","Ressort","Orange","Marteau","Bille","Cercle","Diamant","Roi","Reine",
  "Cavalier","Fou","Plume","Aigle","Loup","Dragon","Sirène","Ange","Vampire","Fantôme",
  "Pirate","Trésor","Île","Désert","Forêt","Montagne","Rivière","Pont","Château","Temple",
  "Pyramide","Sphinx","Laser","Fusée","Planète","Comète","Espace","Satellite","Antenne","Code",
  "Clé","Serrure","Coffre","Bombe","Espion","Agent","Masque","Cape","Théâtre","Cirque",
  "Clown","Magie","Baguette","Chapeau","Lapin","Carotte","Tigre","Lion","Ours","Panda",
  "Singe","Serpent","Araignée","Scorpion","Crabe","Pieuvre","Requin","Baleine","Dauphin","Corail",
  "Perle","Ancre","Voile","Capitaine","Boussole","Horizon","Tempête","Éclair","Tonnerre","Neige",
  "Volcan","Lave","Phénix","Couronne","Sceptre","Trône","Joyau","Or","Argent","Médaille",
  "Coupe","Filet","Balle","Raquette","Ski","Vélo","Moteur","Roue","Volant","Route",
  "Métro","Train","Valise","Passeport","Avion","Aile","Nuage","Parachute","Pomme","Cœur",
  "Œil","Main","Dent","Langue","Cloche","Miroir","Bougie","Lampe","Échelle","Corde",
];

function makeBoard() {
  const words = shuffle(CN_WORDS).slice(0, 25);
  const start = Math.random() < 0.5 ? "red" : "blue";
  const other = start === "red" ? "blue" : "red";
  const colors = shuffle([
    ...Array(9).fill(start), ...Array(8).fill(other),
    ...Array(7).fill("neutral"), "assassin",
  ]);
  return {
    cells: words.map((w, i) => ({ word: w, color: colors[i], shown: false })),
    start,
  };
}

function Codenames({ onExit }) {
  const [step, setStep] = useState("intro"); // intro, play
  const [board, setBoard] = useState(() => makeBoard());
  const [turn, setTurn] = useState(board.start);
  const [spyView, setSpyView] = useState(false);
  const [over, setOver] = useState(null); // null | {winner, reason}

  function newGame() {
    const b = makeBoard();
    setBoard(b); setTurn(b.start); setSpyView(false); setOver(null);
  }
  const colorMap = { red: C.red, blue: C.blue, neutral: C.neutral, assassin: C.assassin };
  const teamName = (t) => (t === "red" ? "Rouge" : "Bleu");

  const remaining = (t) => board.cells.filter((c) => c.color === t && !c.shown).length;
  const redLeft = remaining("red"), blueLeft = remaining("blue");

  function tap(i) {
    if (over || spyView) return;
    const cell = board.cells[i];
    if (cell.shown) return;
    const cells = board.cells.map((c, j) => j === i ? { ...c, shown: true } : c);
    const col = cell.color;

    if (col === "assassin") {
      setBoard({ ...board, cells });
      setOver({ winner: turn === "red" ? "blue" : "red", reason: "assassin" });
      return;
    }
    const newBoard = { ...board, cells };
    setBoard(newBoard);

    const rLeft = newBoard.cells.filter((c) => c.color === "red" && !c.shown).length;
    const bLeft = newBoard.cells.filter((c) => c.color === "blue" && !c.shown).length;
    if (rLeft === 0) { setOver({ winner: "red", reason: "done" }); return; }
    if (bLeft === 0) { setOver({ winner: "blue", reason: "done" }); return; }

    if (col !== turn) setTurn(turn === "red" ? "blue" : "red"); // neutre ou couleur adverse → on passe
    // si col === turn : l'équipe continue (rien à faire)
  }

  /* ---- INTRO ---- */
  if (step === "intro") {
    return (
      <div className="slideUp">
        <Header title="Codenames" onBack={onExit} />
        <div style={{ background: C.card, border: `1.5px solid ${C.cardEdge}`, borderRadius: 22, padding: 20 }}>
          <div style={{ fontFamily: FONT, fontWeight: 800, color: C.ink, fontSize: 18, marginBottom: 8 }}>Règles express</div>
          <ul style={{ color: C.sub, fontSize: 14, lineHeight: 1.6, paddingLeft: 18, margin: 0 }}>
            <li>Deux équipes : <b style={{ color: C.red }}>Rouge</b> et <b style={{ color: C.blue }}>Bleu</b>.</li>
            <li>Chaque équipe a <b style={{ color: C.ink }}>un maître-espion</b> qui voit la clé des couleurs.</li>
            <li>Il donne un indice <b style={{ color: C.ink }}>(un mot + un chiffre)</b> à voix haute.</li>
            <li>Son équipe touche les cartes qu'elle pense être les siennes.</li>
            <li>Carte neutre = le tour passe. Carte adverse = cadeau à l'autre équipe.</li>
            <li>La carte <b style={{ color: C.amber }}>Assassin</b> 💀 = défaite immédiate !</li>
            <li>Première équipe à trouver toutes ses cartes = gagne.</li>
          </ul>
        </div>
        <div style={{ marginTop: 18 }}>
          <Btn color={C.cyan} onClick={() => { newGame(); setStep("play"); }}><Grid3x3 size={20} /> Générer une grille</Btn>
        </div>
      </div>
    );
  }

  /* ---- PLAY ---- */
  const turnCol = colorMap[turn];
  return (
    <div className="slideUp" style={{ position: "relative" }}>
      <Header title="Codenames" onBack={onExit}
        right={<button className="tap" onClick={newGame} style={iconBtn(C.amber)}><Shuffle size={18} /></button>} />

      {/* bandeau scores + tour */}
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <div style={{ flex: 1, background: `${C.red}1f`, border: `1.5px solid ${C.red}`, borderRadius: 14, padding: "8px 0", textAlign: "center" }}>
          <div style={{ color: C.red, fontSize: 11, fontWeight: 700, textTransform: "uppercase" }}>Rouge</div>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 22, color: C.ink }}>{redLeft}</div>
        </div>
        <div style={{ flex: 1.2, background: C.card, border: `1.5px solid ${turnCol}`, borderRadius: 14, padding: "8px 0", textAlign: "center" }}>
          <div style={{ color: C.sub, fontSize: 11, fontWeight: 700, textTransform: "uppercase" }}>Au tour de</div>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 18, color: turnCol }}>{teamName(turn)}</div>
        </div>
        <div style={{ flex: 1, background: `${C.blue}1f`, border: `1.5px solid ${C.blue}`, borderRadius: 14, padding: "8px 0", textAlign: "center" }}>
          <div style={{ color: C.blue, fontSize: 11, fontWeight: 700, textTransform: "uppercase" }}>Bleu</div>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 22, color: C.ink }}>{blueLeft}</div>
        </div>
      </div>

      {/* grille */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 6 }}>
        {board.cells.map((c, i) => {
          const reveal = c.shown || spyView;
          const cc = colorMap[c.color];
          const isAssassin = c.color === "assassin";
          const bg = c.shown ? cc : spyView ? `${cc}2e` : C.card;
          const border = reveal ? cc : C.cardEdge;
          const txt = c.shown ? (isAssassin || c.color === "red" ? "#fff" : "#160a26") : C.ink;
          return (
            <button key={i} className="tap" onClick={() => tap(i)} disabled={c.shown || spyView || !!over}
              style={{ aspectRatio: "1 / 1", borderRadius: 12, border: `2px solid ${border}`, background: bg,
                color: txt, fontFamily: FONT, fontWeight: 700, fontSize: 11.5, lineHeight: 1.1, padding: 2,
                cursor: c.shown || spyView || over ? "default" : "pointer", display: "flex",
                alignItems: "center", justifyContent: "center", textAlign: "center", position: "relative",
                opacity: c.shown && !isAssassin && c.color !== turn && !over ? .85 : 1 }}>
              {c.shown && isAssassin ? <Skull size={22} /> : c.word}
              {spyView && !c.shown && isAssassin && <Skull size={14} style={{ position: "absolute", top: 3, right: 3 }} />}
            </button>
          );
        })}
      </div>

      {/* contrôles */}
      <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
        <Btn color={spyView ? C.amber : C.cardEdge} onClick={() => setSpyView((v) => !v)} style={{ flex: 1 }}>
          {spyView ? <><EyeOff size={18} /> Cacher la clé</> : <><Eye size={18} /> Vue maître-espion</>}
        </Btn>
        <Btn color={turnCol} onClick={() => setTurn(turn === "red" ? "blue" : "red")} disabled={!!over} style={{ flex: 1 }}>
          <Flag size={18} /> Finir le tour
        </Btn>
      </div>
      {spyView && (
        <p style={{ textAlign: "center", color: C.amber, fontSize: 12.5, marginTop: 10, fontWeight: 700 }}>
          👀 Réservé aux maîtres-espions — cache la clé avant de rendre le téléphone.
        </p>
      )}

      {/* fin de partie */}
      {over && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(12,5,24,.82)", display: "flex",
          alignItems: "center", justifyContent: "center", padding: 24, zIndex: 20 }}>
          <div className="pop" style={{ background: C.card, border: `2px solid ${colorMap[over.winner]}`, borderRadius: 26,
            padding: 28, textAlign: "center", maxWidth: 360, width: "100%", position: "relative", overflow: "hidden" }}>
            <Confetti color={colorMap[over.winner]} />
            <div style={{ fontSize: 60 }}>{over.reason === "assassin" ? "💀" : "🏆"}</div>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 26, color: colorMap[over.winner], marginTop: 4 }}>
              L'équipe {teamName(over.winner)} gagne !
            </div>
            <p style={{ color: C.sub, marginTop: 6, fontSize: 14 }}>
              {over.reason === "assassin" ? "L'autre équipe a touché l'assassin… 😬" : "Toutes les cartes trouvées. Bravo !"}
            </p>
            <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 10 }}>
              <Btn color={C.cyan} onClick={newGame}><RotateCcw size={18} /> Nouvelle grille</Btn>
              <Btn color={C.sub} ghost onClick={onExit}>Retour au menu</Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================
   JEU 3  —  UNDERCOVER (version compacte)
   ============================================================ */
const UC_PAIRS = [
  ["Chat","Chien"],["Coca","Pepsi"],["Pizza","Lasagne"],["Mer","Océan"],["Étudiant","Professeur"],
  ["Lion","Tigre"],["Café","Thé"],["Voiture","Camion"],["Burger","Sandwich"],["Crêpe","Gaufre"],
  ["Vélo","Trottinette"],["Avion","Hélicoptère"],["Montagne","Colline"],["Pomme","Poire"],["Roi","Empereur"],
  ["Médecin","Infirmier"],["Police","Gendarme"],["Sushi","Maki"],["Glace","Sorbet"],["Guitare","Ukulélé"],
  ["Plage","Désert"],["Soleil","Lune"],["Forêt","Jungle"],["Loup","Renard"],["Requin","Dauphin"],
  ["Château","Palais"],["Banane","Plantain"],["Chocolat","Bonbon"],["Train","Métro"],["Bateau","Voilier"],
  ["Sorcier","Magicien"],["Voleur","Bandit"],["Cinéma","Théâtre"],["Stade","Gymnase"],["Hôtel","Auberge"],
  ["Fraise","Framboise"],["Citron","Orange"],["Tomate","Poivron"],["Pull","Sweat"],["Veste","Manteau"],
  ["Vampire","Loup-garou"],["Fantôme","Zombie"],["Licorne","Pégase"],["Dragon","Dinosaure"],["Pirate","Corsaire"],
  ["Football","Rugby"],["Tennis","Badminton"],["Boxe","Karaté"],["Ski","Snowboard"],["Yoga","Pilates"],
];
const UC_MODES = {
  classic: { name: "Classique", icon: Skull, accent: C.pink, desc: "1 imposteur, mot proche.", min: 4 },
  double:  { name: "Double agent", icon: Ghost, accent: C.cyan, desc: "2 imposteurs.", min: 5 },
  spy:     { name: "Espion", icon: EyeOff, accent: C.amber, desc: "1 joueur sans mot.", min: 4 },
  custom:  { name: "Perso", icon: Settings2, accent: C.lime, desc: "Tes propres mots.", min: 4 },
};

function Undercover({ onExit }) {
  const [screen, setScreen] = useState("setup");
  const [mode, setMode] = useState("classic");
  const [players, setPlayers] = useState(["", "", "", ""]);
  const [cCivil, setCCivil] = useState(""); const [cImp, setCImp] = useState("");
  const [round, setRound] = useState(null);
  const [idx, setIdx] = useState(0);
  const [votes, setVotes] = useState({});
  const [accused, setAccused] = useState(null);

  const clean = players.map((p) => p.trim()).filter(Boolean);
  const M = UC_MODES[mode];

  function start() {
    let cw, iw;
    if (mode === "custom") { cw = cCivil.trim() || "Mot A"; iw = cImp.trim() || "Mot B"; }
    else { let p = pick(UC_PAIRS); if (Math.random() < .5) p = [p[1], p[0]]; [cw, iw] = p; }
    const order = shuffle(clean);
    const a = order.map((name) => ({ name, role: "civil", word: cw }));
    const r = shuffle(a.map((_, i) => i));
    if (mode === "spy") a[r[0]] = { name: a[r[0]].name, role: "spy", word: null };
    else { const n = mode === "double" ? 2 : 1; for (let k = 0; k < n; k++) a[r[k]] = { name: a[r[k]].name, role: "imposter", word: iw }; }
    setRound({ a, cw, iw, mode }); setIdx(0); setVotes(Object.fromEntries(clean.map((n) => [n, 0]))); setAccused(null);
    setScreen("reveal");
  }

  /* SETUP */
  if (screen === "setup") {
    const few = clean.length < M.min;
    const can = !few && (mode !== "custom" || (cCivil.trim() && cImp.trim()));
    return (
      <div className="slideUp">
        <Header title="Undercover" onBack={onExit} />
        <div style={{ fontFamily: FONT, fontWeight: 800, color: C.ink, marginBottom: 10 }}>Mode</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20 }}>
          {Object.entries(UC_MODES).map(([id, m]) => {
            const Icon = m.icon, active = mode === id;
            return (
              <button key={id} className="tap" onClick={() => setMode(id)} style={{ textAlign: "left", padding: 13, borderRadius: 16,
                cursor: "pointer", background: active ? m.accent : C.card, border: `2px solid ${active ? m.accent : C.cardEdge}`,
                color: active ? "#160a26" : C.ink }}>
                <Icon size={20} /><div style={{ fontFamily: FONT, fontWeight: 800, marginTop: 4 }}>{m.name}</div>
                <div style={{ fontSize: 11, opacity: .8 }}>{m.desc}</div>
              </button>
            );
          })}
        </div>
        {mode === "custom" && (
          <div className="pop" style={{ marginBottom: 20, display: "flex", flexDirection: "column", gap: 10 }}>
            <Field value={cCivil} onChange={setCCivil} placeholder="Mot des civils" color={C.lime} />
            <Field value={cImp} onChange={setCImp} placeholder="Mot de l'imposteur" color={C.pink} />
          </div>
        )}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
          <div style={{ fontFamily: FONT, fontWeight: 800, color: C.ink }}>Joueurs ({clean.length})</div>
          <Pill color={few ? C.danger : C.lime}>min. {M.min}</Pill>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
          {players.map((p, i) => (
            <div key={i} style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <Field value={p} onChange={(v) => setPlayers((pl) => pl.map((x, j) => j === i ? v : x))} placeholder={`Joueur ${i + 1}`} />
              {players.length > 4 && <button className="tap" onClick={() => setPlayers((pl) => pl.filter((_, j) => j !== i))}
                style={{ ...miniBtn("transparent", C.danger), width: 34, height: 34 }}><X size={18} /></button>}
            </div>
          ))}
        </div>
        {players.length < 20 && (
          <button className="tap" onClick={() => setPlayers((pl) => [...pl, ""])} style={{ width: "100%", marginTop: 12,
            padding: 12, borderRadius: 14, cursor: "pointer", background: "transparent", border: `1.5px dashed ${C.cardEdge}`,
            color: C.sub, fontFamily: FONT, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            <Plus size={18} /> Ajouter un joueur
          </button>
        )}
        <div style={{ marginTop: 20 }}>
          <Btn color={M.accent} disabled={!can} onClick={start}><Shuffle size={20} /> {few ? `${M.min} joueurs min.` : "Distribuer les mots"}</Btn>
        </div>
      </div>
    );
  }

  /* REVEAL */
  if (screen === "reveal" && round) {
    const cur = round.a[idx];
    return <UCReveal cur={cur} index={idx} total={round.a.length}
      onNext={() => { if (idx + 1 < round.a.length) setIdx(idx + 1); else setScreen("vote"); }} onBack={() => setScreen("setup")} />;
  }

  /* VOTE */
  if (screen === "vote" && round) {
    const names = round.a.map((x) => x.name);
    const total = Object.values(votes).reduce((s, v) => s + v, 0);
    const max = Math.max(0, ...Object.values(votes));
    const leaders = names.filter((n) => votes[n] === max && max > 0);
    return (
      <div className="slideUp">
        <Header title="Votes" onBack={() => setScreen("reveal")} />
        <p style={{ color: C.sub, textAlign: "center", marginBottom: 14, fontSize: 14 }}>
          Après les indices, votez ! Touchez + à chaque voix. ({total})
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {names.map((name) => {
            const v = votes[name] || 0, lead = max > 0 && v === max;
            return (
              <div key={name} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", borderRadius: 16,
                background: lead ? `${C.pink}22` : C.card, border: `1.5px solid ${lead ? C.pink : C.cardEdge}` }}>
                <span style={{ flex: 1, color: C.ink, fontFamily: FONT, fontWeight: 700 }}>{name}</span>
                <button className="tap" onClick={() => setVotes((s) => ({ ...s, [name]: Math.max(0, (s[name] || 0) - 1) }))} style={miniBtn(C.cardEdge, C.sub)}><Minus size={18} /></button>
                <span style={{ width: 30, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 22, color: lead ? C.pink : C.ink }}>{v}</span>
                <button className="tap" onClick={() => setVotes((s) => ({ ...s, [name]: (s[name] || 0) + 1 }))} style={miniBtn(C.pink, "#160a26")}><Plus size={18} /></button>
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 20 }}>
          <Btn color={C.amber} disabled={leaders.length !== 1} onClick={() => { setAccused(leaders[0]); setScreen("results"); }}>
            <Trophy size={20} /> {leaders.length === 0 ? "Ajoutez des votes" : leaders.length > 1 ? "Égalité — départagez" : `Accuser ${leaders[0]}`}
          </Btn>
        </div>
      </div>
    );
  }

  /* RESULTS */
  if (screen === "results" && round) {
    const acc = round.a.find((x) => x.name === accused);
    const caught = acc && (acc.role === "imposter" || acc.role === "spy");
    return (
      <div className="slideUp" style={{ position: "relative" }}>
        <Confetti color={caught ? C.lime : C.pink} />
        <div style={{ textAlign: "center", paddingTop: 6 }}>
          <div className="pop" style={{ fontSize: 66 }}>{caught ? "🎉" : "😈"}</div>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 28, color: caught ? C.lime : C.pink, marginTop: 4 }}>
            {caught ? "Les civils gagnent !" : "L'imposteur s'échappe !"}
          </div>
          <p style={{ color: C.sub, marginTop: 6 }}>{accused} était {caught ? "le traître" : "innocent"}.</p>
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
          <div style={{ flex: 1, background: C.card, border: `1.5px solid ${C.cyan}`, borderRadius: 16, padding: 14, textAlign: "center" }}>
            <div style={{ fontSize: 11, color: C.cyan, textTransform: "uppercase" }}>Mot civils</div>
            <div style={{ fontFamily: FONT, fontWeight: 800, color: C.ink, fontSize: 18, marginTop: 4 }}>{round.cw}</div>
          </div>
          <div style={{ flex: 1, background: C.card, border: `1.5px solid ${C.pink}`, borderRadius: 16, padding: 14, textAlign: "center" }}>
            <div style={{ fontSize: 11, color: C.pink, textTransform: "uppercase" }}>{round.mode === "spy" ? "Espion" : "Mot imposteur"}</div>
            <div style={{ fontFamily: FONT, fontWeight: 800, color: C.ink, fontSize: 18, marginTop: 4 }}>{round.mode === "spy" ? "Aucun mot" : round.iw}</div>
          </div>
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 800, color: C.ink, margin: "18px 0 10px" }}>Les rôles</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {round.a.map((x) => {
            const info = { civil: { t: "Civil", c: C.cyan, I: Check }, imposter: { t: "Imposteur", c: C.pink, I: Skull }, spy: { t: "Espion", c: C.amber, I: EyeOff } }[x.role];
            const { I } = info;
            return (
              <div key={x.name} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 14px", borderRadius: 14,
                background: C.card, border: `1.5px solid ${x.name === accused ? C.amber : C.cardEdge}` }}>
                <div style={{ width: 30, height: 30, borderRadius: 10, background: `${info.c}22`, color: info.c, display: "flex", alignItems: "center", justifyContent: "center" }}><I size={16} /></div>
                <span style={{ flex: 1, color: C.ink, fontFamily: FONT, fontWeight: 700 }}>{x.name}</span>
                {x.name === accused && <Pill color={C.amber}>accusé</Pill>}
                <span style={{ color: info.c, fontFamily: FONT, fontWeight: 800, fontSize: 13 }}>{info.t}</span>
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 10 }}>
          <Btn color={C.lime} onClick={() => setScreen("setup")}><Play size={20} /> Rejouer</Btn>
          <Btn color={C.cyan} ghost onClick={onExit}>Retour au menu</Btn>
        </div>
      </div>
    );
  }
  return null;
}

function UCReveal({ cur, index, total, onNext, onBack }) {
  const [flipped, setFlipped] = useState(false);
  useEffect(() => { setFlipped(false); }, [index]);
  const rs = {
    civil: { tag: "CIVIL", color: C.cyan, sub: "Mémorise ton mot, reste discret." },
    imposter: { tag: "IMPOSTEUR 😈", color: C.pink, sub: "Mot proche… fais comme si de rien n'était !" },
    spy: { tag: "ESPION 🕶️", color: C.amber, sub: "Aucun mot. Bluffe et devine !" },
  }[cur.role];
  return (
    <div className="slideUp">
      <Header title={`Mot ${index + 1}/${total}`} onBack={onBack} />
      <p style={{ textAlign: "center", color: C.sub, marginBottom: 16 }}>Passe le téléphone à <b style={{ color: C.ink, fontSize: 18 }}>{cur.name}</b>.</p>
      <div style={{ perspective: 1400, height: 320 }} onClick={() => setFlipped(true)}>
        <div className={`flip-inner ${flipped ? "flipped" : ""}`} style={{ position: "relative", width: "100%", height: "100%" }}>
          <div className="flip-face tap" style={{ borderRadius: 28, background: `linear-gradient(160deg, ${C.bg3}, ${C.card})`,
            border: `2px solid ${C.cardEdge}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, cursor: "pointer" }}>
            <Hand size={50} color={C.amber} className="floatY" />
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 24, color: C.ink }}>{cur.name}</div>
            <Pill color={C.amber}>Touche pour voir ton mot</Pill>
          </div>
          <div className="flip-face flip-back" style={{ borderRadius: 28, background: `linear-gradient(160deg, ${rs.color}18, ${C.card})`,
            border: `2px solid ${rs.color}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24, textAlign: "center", boxShadow: `0 18px 50px ${rs.color}33` }}>
            <span className="glow" style={{ color: rs.color, fontFamily: FONT, fontWeight: 800, letterSpacing: 2, fontSize: 14 }}>{rs.tag}</span>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: cur.word ? 42 : 28, color: C.ink, margin: "12px 0", lineHeight: 1.05 }}>{cur.word || "🤐 Aucun mot"}</div>
            <p style={{ color: C.sub, fontSize: 14, maxWidth: 250 }}>{rs.sub}</p>
          </div>
        </div>
      </div>
      <div style={{ marginTop: 20 }}>
        <Btn color={flipped ? C.lime : C.cardEdge} disabled={!flipped} onClick={onNext}>
          {index + 1 < total ? <>J'ai vu — suivant <ChevronRight size={20} /></> : <>On passe au vote <ArrowRight size={20} /></>}
        </Btn>
      </div>
    </div>
  );
}
