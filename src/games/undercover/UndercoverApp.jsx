import React, { useState, useMemo, useEffect } from "react";
import {
    Users, Play, Eye, EyeOff, Vote, Trophy, History, Plus, Minus, X,
    ArrowRight, ArrowLeft, Shuffle, Crown, Skull, Ghost, Sparkles,
    Hand, RotateCcw, Settings2, Check, Trash2, ChevronRight, Star,
} from "lucide-react";
import { useSocket } from "../../components/multiplayer/Multiplayer.jsx";

/* ============================================================
   PALETTE  —  "Salle d'interrogatoire qui fait la fête"
   nuit violette + néons électriques
   ============================================================ */
const C = {
    bg1: "#1a0b2e",
    bg2: "#2d1654",
    bg3: "#3a0f5c",
    ink: "#f5ecff",
    sub: "#b9a4e0",
    pink: "#ff3d81",
    lime: "#c6ff4a",
    cyan: "#2de2e6",
    amber: "#ffb627",
    card: "#241043",
    cardEdge: "#3d2168",
    danger: "#ff4d6d",
};

const FONT = `'Baloo 2','Segoe UI Rounded','SF Pro Rounded',system-ui,-apple-system,sans-serif`;

/* ============================================================
   BASE DE MOTS  —  paires de mots proches (FR)
   Largement extensible : ajoute des lignes [ "A", "B" ].
   ============================================================ */
const WORD_PAIRS = [
    // Animaux
    ["Chat","Chien"],["Lion","Tigre"],["Loup","Renard"],["Lapin","Lièvre"],["Souris","Rat"],
    ["Crocodile","Alligator"],["Grenouille","Crapaud"],["Abeille","Guêpe"],["Papillon","Libellule"],
    ["Tortue","Escargot"],["Dauphin","Requin"],["Baleine","Cachalot"],["Cheval","Âne"],["Vache","Taureau"],
    ["Mouton","Chèvre"],["Poule","Canard"],["Aigle","Faucon"],["Corbeau","Pie"],["Pigeon","Tourterelle"],
    ["Hibou","Chouette"],["Singe","Gorille"],["Léopard","Guépard"],["Hamster","Cochon d'Inde"],
    ["Perroquet","Perruche"],["Moustique","Mouche"],["Araignée","Scorpion"],["Serpent","Lézard"],
    ["Phoque","Otarie"],["Ours","Panda"],["Kangourou","Wallaby"],["Pingouin","Manchot"],["Cerf","Renne"],
    ["Sanglier","Cochon"],["Hérisson","Porc-épic"],["Écureuil","Marmotte"],["Méduse","Pieuvre"],
    // Nourriture
    ["Pizza","Lasagne"],["Burger","Sandwich"],["Frites","Chips"],["Crêpe","Pancake"],["Gaufre","Beignet"],
    ["Croissant","Pain au chocolat"],["Baguette","Ficelle"],["Spaghetti","Tagliatelle"],["Risotto","Paella"],
    ["Sushi","Maki"],["Glace","Sorbet"],["Gâteau","Tarte"],["Chocolat","Bonbon"],["Macaron","Meringue"],
    ["Ketchup","Mayonnaise"],["Sel","Sucre"],["Miel","Confiture"],["Beurre","Margarine"],["Fromage","Yaourt"],
    ["Pomme","Poire"],["Orange","Mandarine"],["Citron","Citron vert"],["Fraise","Framboise"],
    ["Cerise","Groseille"],["Banane","Plantain"],["Tomate","Poivron"],["Carotte","Navet"],["Oignon","Échalote"],
    ["Ail","Gingembre"],["Champignon","Truffe"],["Riz","Quinoa"],["Soupe","Bouillon"],["Salade","Crudités"],
    ["Steak","Escalope"],["Poulet","Dinde"],["Saumon","Truite"],["Thon","Sardine"],["Crevette","Gambas"],
    ["Huître","Moule"],["Hamburger","Hot-dog"],["Kebab","Tacos"],["Nem","Samoussa"],["Quiche","Tourte"],
    ["Raclette","Fondue"],["Couscous","Tajine"],["Ravioli","Gnocchi"],["Cookie","Brownie"],["Donut","Bagel"],
    // Boissons
    ["Coca","Pepsi"],["Café","Thé"],["Jus","Smoothie"],["Bière","Vin"],["Whisky","Rhum"],["Vodka","Gin"],
    ["Limonade","Soda"],["Lait","Crème"],["Eau plate","Eau gazeuse"],["Champagne","Mousseux"],
    ["Cappuccino","Latte"],["Mojito","Caïpirinha"],["Sirop","Nectar"],
    // Maison & objets
    ["Chaise","Tabouret"],["Fauteuil","Canapé"],["Table","Bureau"],["Lit","Matelas"],["Couverture","Plaid"],
    ["Oreiller","Coussin"],["Lampe","Bougie"],["Rideau","Store"],["Tapis","Moquette"],["Miroir","Vitre"],
    ["Armoire","Commode"],["Tiroir","Placard"],["Assiette","Plateau"],["Verre","Tasse"],["Fourchette","Cuillère"],
    ["Couteau","Ciseaux"],["Casserole","Poêle"],["Four","Micro-ondes"],["Frigo","Congélateur"],
    ["Balai","Aspirateur"],["Éponge","Serviette"],["Savon","Shampoing"],["Brosse","Peigne"],["Clé","Cadenas"],
    ["Marteau","Tournevis"],["Clou","Vis"],["Bougeoir","Chandelier"],["Vase","Pot"],["Cintre","Pince"],
    ["Parapluie","Parasol"],["Horloge","Réveil"],["Calendrier","Agenda"],["Crayon","Stylo"],["Gomme","Taille-crayon"],
    ["Cahier","Carnet"],["Livre","Magazine"],["Enveloppe","Timbre"],["Ampoule","Néon"],["Prise","Interrupteur"],
    // Tech
    ["Téléphone","Tablette"],["Ordinateur","Laptop"],["Télé","Écran"],["Souris","Clavier"],["Casque","Écouteurs"],
    ["Manette","Joystick"],["Câble","Fil"],["Chargeur","Batterie"],["Appareil photo","Caméra"],
    ["Drone","Hélicoptère"],["Robot","Androïde"],["Wifi","Bluetooth"],["Email","SMS"],["Appli","Logiciel"],
    ["Internet","Réseau"],["Console","Borne d'arcade"],["Imprimante","Scanner"],["Montre","Bracelet connecté"],
    // Transport
    ["Voiture","Camion"],["Moto","Scooter"],["Vélo","Trottinette"],["Bus","Tram"],["Train","Métro"],
    ["Avion","Hélicoptère"],["Bateau","Voilier"],["Sous-marin","Paquebot"],["Fusée","Satellite"],["Taxi","VTC"],
    ["Camping-car","Caravane"],["Skateboard","Roller"],["Tracteur","Bulldozer"],["Téléphérique","Funiculaire"],
    ["Montgolfière","Planeur"],["Jet-ski","Kayak"],
    // Nature & lieux naturels
    ["Mer","Océan"],["Lac","Étang"],["Rivière","Fleuve"],["Montagne","Colline"],["Forêt","Bois"],
    ["Désert","Plage"],["Volcan","Geyser"],["Île","Presqu'île"],["Grotte","Caverne"],["Cascade","Torrent"],
    ["Nuage","Brouillard"],["Pluie","Neige"],["Orage","Tempête"],["Soleil","Lune"],["Étoile","Planète"],
    ["Vent","Brise"],["Arbre","Buisson"],["Fleur","Plante"],["Rose","Tulipe"],["Herbe","Mousse"],
    ["Sable","Gravier"],["Roche","Caillou"],["Glacier","Iceberg"],["Marais","Mangrove"],["Canyon","Falaise"],
    ["Prairie","Savane"],["Jungle","Brousse"],["Source","Puits"],["Arc-en-ciel","Aurore boréale"],
    // Bâtiments & lieux
    ["École","Université"],["Hôpital","Clinique"],["Restaurant","Café"],["Hôtel","Auberge"],["Musée","Galerie"],
    ["Bibliothèque","Librairie"],["Cinéma","Théâtre"],["Église","Cathédrale"],["Château","Palais"],
    ["Magasin","Supermarché"],["Banque","Poste"],["Gare","Aéroport"],["Stade","Gymnase"],["Parc","Jardin"],
    ["Prison","Cachot"],["Usine","Entrepôt"],["Pharmacie","Laboratoire"],["Boulangerie","Pâtisserie"],
    ["Marché","Bazar"],["Phare","Tour"],["Pont","Tunnel"],["Mosquée","Temple"],["Cabane","Chalet"],
    ["Appartement","Studio"],["Villa","Manoir"],["Casino","Bar"],["Piscine","Spa"],["Zoo","Aquarium"],
    // Métiers & personnes
    ["Étudiant","Professeur"],["Médecin","Infirmier"],["Policier","Gendarme"],["Pompier","Ambulancier"],
    ["Avocat","Juge"],["Chef","Cuisinier"],["Serveur","Barman"],["Acteur","Chanteur"],["Peintre","Sculpteur"],
    ["Écrivain","Journaliste"],["Pilote","Capitaine"],["Soldat","Officier"],["Roi","Empereur"],
    ["Prince","Chevalier"],["Sorcier","Magicien"],["Voleur","Bandit"],["Détective","Espion"],["Coiffeur","Barbier"],
    ["Dentiste","Orthodontiste"],["Plombier","Électricien"],["Jardinier","Fermier"],["Vétérinaire","Zoologiste"],
    ["Architecte","Ingénieur"],["Photographe","Cameraman"],["DJ","Musicien"],["Boxeur","Catcheur"],
    ["Astronaute","Cosmonaute"],["Marin","Pêcheur"],["Maçon","Charpentier"],["Pâtissier","Chocolatier"],
    ["Comptable","Banquier"],["Maire","Député"],["Pape","Évêque"],["Pirate","Corsaire"],
    // Sport
    ["Football","Rugby"],["Tennis","Badminton"],["Basket","Handball"],["Boxe","Karaté"],["Judo","Lutte"],
    ["Natation","Plongée"],["Ski","Snowboard"],["Patinage","Hockey"],["VTT","BMX"],["Course","Marathon"],
    ["Yoga","Pilates"],["Golf","Mini-golf"],["Volley","Beach-volley"],["Escalade","Randonnée"],
    ["Surf","Kitesurf"],["Musculation","Crossfit"],["Danse","Ballet"],["Échecs","Dames"],["Tir à l'arc","Fléchettes"],
    ["Aviron","Canoë"],["Équitation","Polo"],["Escrime","Sabre"],["Pétanque","Bowling"],["Billard","Snooker"],
    // Vêtements
    ["Pull","Sweat"],["T-shirt","Polo"],["Chemise","Blouse"],["Pantalon","Jean"],["Short","Bermuda"],
    ["Jupe","Robe"],["Veste","Manteau"],["Chaussure","Basket"],["Botte","Sandale"],["Chaussette","Collant"],
    ["Casquette","Chapeau"],["Écharpe","Foulard"],["Gant","Moufle"],["Cravate","Nœud papillon"],
    ["Ceinture","Bretelles"],["Lunettes","Monocle"],["Sac à dos","Sacoche"],["Pyjama","Peignoir"],
    ["Maillot","Survêtement"],["Bonnet","Cagoule"],["Talons","Mocassins"],["Bague","Bracelet"],
    // Divertissement & musique
    ["Film","Série"],["Livre","BD"],["Jeu vidéo","Jeu de société"],["Concert","Festival"],["Fête","Soirée"],
    ["Anniversaire","Mariage"],["Carnaval","Parade"],["Magie","Cirque"],["Roman","Poème"],["Musique","Chanson"],
    ["Guitare","Ukulélé"],["Piano","Orgue"],["Violon","Alto"],["Batterie","Tambour"],["Trompette","Saxophone"],
    ["Flûte","Clarinette"],["Harpe","Lyre"],["Accordéon","Harmonica"],["Karaoké","Playback"],["Opéra","Comédie musicale"],
    // Émotions & concepts
    ["Amour","Amitié"],["Joie","Bonheur"],["Peur","Angoisse"],["Colère","Rage"],["Tristesse","Mélancolie"],
    ["Rêve","Cauchemar"],["Courage","Bravoure"],["Mensonge","Secret"],["Vérité","Réalité"],["Chance","Destin"],
    ["Jalousie","Envie"],["Espoir","Foi"],["Honte","Gêne"],["Fierté","Vanité"],["Calme","Sérénité"],
    // Corps
    ["Main","Pied"],["Bras","Jambe"],["Œil","Oreille"],["Nez","Bouche"],["Doigt","Orteil"],["Cheveux","Barbe"],
    ["Dent","Langue"],["Cœur","Poumon"],["Cerveau","Crâne"],["Genou","Coude"],["Épaule","Hanche"],["Ongle","Cil"],
    // Divers / objets fun
    ["Or","Argent"],["Diamant","Cristal"],["Feu","Flamme"],["Boussole","GPS"],["Drapeau","Bannière"],
    ["Médaille","Trophée"],["Couronne","Tiare"],["Épée","Dague"],["Bouclier","Armure"],["Arc","Arbalète"],
    ["Trésor","Butin"],["Carte","Plan"],["Pièce","Billet"],["Cloche","Sonnette"],["Fusée de détresse","Feu d'artifice"],
    ["Aimant","Boussole"],["Loupe","Microscope"],["Télescope","Jumelles"],["Sablier","Chronomètre"],
    ["Bougie d'anniversaire","Lanterne"],["Ballon","Bulle"],["Cerf-volant","Drapeau"],["Toboggan","Balançoire"],
    ["Échelle","Escabeau"],["Corde","Chaîne"],["Filet","Hameçon"],["Tente","Hamac"],
    // Temps & saisons
    ["Été","Printemps"],["Hiver","Automne"],["Matin","Soir"],["Jour","Nuit"],["Hier","Demain"],
    ["Minute","Seconde"],["Aube","Crépuscule"],["Midi","Minuit"],["Week-end","Vacances"],
    // Bonus rigolos
    ["Vampire","Loup-garou"],["Fantôme","Zombie"],["Sorcière","Fée"],["Dragon","Dinosaure"],["Licorne","Pégase"],
    ["Père Noël","Lapin de Pâques"],["Sirène","Triton"],["Géant","Ogre"],["Lutin","Gnome"],["Momie","Squelette"],
    ["Extraterrestre","OVNI"],["Super-héros","Méchant"],["Ninja","Samouraï"],["Clown","Mime"],["Marionnette","Poupée"],
    ["Selfie","Photo de groupe"],["Emoji","Sticker"],["Influenceur","Youtubeur"],["Podcast","Radio"],["Meme","Gif"],
];

/* ============================================================
   MODES
   ============================================================ */
const MODES = {
    classic: { id: "classic", name: "Classique", icon: Skull, accent: C.pink,
        desc: "1 imposteur reçoit un mot proche. Démasquez-le.", minP: 4 },
    double:  { id: "double", name: "Double agent", icon: Ghost, accent: C.cyan,
        desc: "2 imposteurs partagent le mot proche. Méfiance !", minP: 5 },
    spy:     { id: "spy", name: "Espion", icon: EyeOff, accent: C.amber,
        desc: "1 joueur ne reçoit aucun mot. Il doit bluffer.", minP: 4 },
    custom:  { id: "custom", name: "Personnalisé", icon: Settings2, accent: C.lime,
        desc: "Vous écrivez vos propres mots (civils + imposteur).", minP: 4 },
};

/* ============================================================
   HELPERS
   ============================================================ */
const shuffle = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
};
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

/* ============================================================
   STYLE GLOBAL  (keyframes, focus, scrollbar)
   ============================================================ */
function GlobalStyle() {
    return (
        <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&display=swap');
      * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
      @keyframes floatY { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }
      @keyframes pop { 0%{transform:scale(.6);opacity:0} 60%{transform:scale(1.08)} 100%{transform:scale(1);opacity:1} }
      @keyframes slideUp { from{transform:translateY(24px);opacity:0} to{transform:translateY(0);opacity:1} }
      @keyframes glow { 0%,100%{filter:drop-shadow(0 0 6px currentColor)} 50%{filter:drop-shadow(0 0 22px currentColor)} }
      @keyframes confettiFall { to { transform: translateY(115vh) rotate(720deg); opacity:.9 } }
      @keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
      .pop { animation: pop .45s cubic-bezier(.2,.9,.3,1.3) both; }
      .slideUp { animation: slideUp .4s ease both; }
      .floatY { animation: floatY 4s ease-in-out infinite; }
      .glow { animation: glow 2.4s ease-in-out infinite; }
      .flip-wrap { perspective: 1400px; }
      .flip-inner { transition: transform .7s cubic-bezier(.2,.8,.2,1); transform-style: preserve-3d; }
      .flip-inner.flipped { transform: rotateY(180deg); }
      .flip-face { position:absolute; inset:0; backface-visibility:hidden; -webkit-backface-visibility:hidden; }
      .flip-back { transform: rotateY(180deg); }
      .tap { transition: transform .12s ease; }
      .tap:active { transform: scale(.94); }
      @media (prefers-reduced-motion: reduce){ *{animation:none!important; transition:none!important} }
      ::-webkit-scrollbar{ width:0; height:0 }
    `}</style>
    );
}

/* ============================================================
   PETITS COMPOSANTS UI
   ============================================================ */
function Btn({ children, onClick, color = C.pink, disabled, ghost, full = true, style }) {
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className="tap"
            style={{
                width: full ? "100%" : "auto",
                border: ghost ? `2px solid ${color}` : "none",
                background: ghost ? "transparent" : color,
                color: ghost ? color : "#160a26",
                fontFamily: FONT, fontWeight: 800, fontSize: 17,
                padding: "16px 22px", borderRadius: 20, cursor: disabled ? "not-allowed" : "pointer",
                opacity: disabled ? 0.4 : 1,
                boxShadow: ghost ? "none" : `0 8px 0 ${shade(color)}, 0 12px 22px rgba(0,0,0,.35)`,
                display: "flex", alignItems: "center", justifyContent: "center", gap: 10, ...style,
            }}
        >
            {children}
        </button>
    );
}
// assombrit une couleur hex pour l'ombre "bouton 3D"
function shade(hex) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.max(0, (n >> 16) - 60), g = Math.max(0, ((n >> 8) & 255) - 60), b = Math.max(0, (n & 255) - 60);
    return `rgb(${r},${g},${b})`;
}

function Pill({ children, color = C.sub }) {
    return (
        <span style={{
            fontSize: 12, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase",
            color, border: `1.5px solid ${color}`, borderRadius: 999, padding: "5px 12px",
        }}>{children}</span>
    );
}

function Header({ title, onBack, right }) {
    return (
        <div className="flex items-center justify-between" style={{ marginBottom: 18 }}>
            {onBack ? (
                <button onClick={onBack} className="tap" style={{
                    width: 44, height: 44, borderRadius: 16, border: `1.5px solid ${C.cardEdge}`,
                    background: C.card, color: C.ink, display: "flex", alignItems: "center", justifyContent: "center",
                }}><ArrowLeft size={20} /></button>
            ) : <div style={{ width: 44 }} />}
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 20, color: C.ink }}>{title}</div>
            <div style={{ width: 44, display: "flex", justifyContent: "flex-end" }}>{right}</div>
        </div>
    );
}

/* ============================================================
   APP
   ============================================================ */
export default function Undercover({ onExit }) {
    const { players: roomPlayers, room } = useSocket();
    const [screen, setScreen] = useState("home");
    const [mode, setMode] = useState("classic");
    const [customCivil, setCustomCivil] = useState("");
    const [customImposter, setCustomImposter] = useState("");
    const [round, setRound] = useState(null);   // { assignments, civilWord, imposterWord, mode }
    const [revealIdx, setRevealIdx] = useState(0);
    const [votes, setVotes] = useState({});
    const [history, setHistory] = useState([]);

    const cleanPlayers = useMemo(
        () => (roomPlayers || []).map((p) => p.username.trim()).filter(Boolean),
        [roomPlayers]
    );
    const M = MODES[mode];

    /* ----- démarrer une manche ----- */
    function startGame() {
        const names = cleanPlayers;
        if (names.length < M.minP) return;
        let civilWord, imposterWord;
        if (mode === "custom") {
            civilWord = customCivil.trim() || "Mot A";
            imposterWord = customImposter.trim() || "Mot B";
        } else {
            let p = pick(WORD_PAIRS);
            if (Math.random() < 0.5) p = [p[1], p[0]];
            [civilWord, imposterWord] = p;
        }

        const order = shuffle(names);
        const nImposters = mode === "double" ? 2 : 1;
        const assignments = order.map((name) => ({ name, role: "civil", word: civilWord }));

        // choisir les rôles spéciaux
        const idxs = shuffle(assignments.map((_, i) => i));
        if (mode === "spy") {
            const spy = idxs[0];
            assignments[spy] = { name: assignments[spy].name, role: "spy", word: null };
        } else {
            for (let k = 0; k < nImposters; k++) {
                const i = idxs[k];
                assignments[i] = { name: assignments[i].name, role: "imposter", word: imposterWord };
            }
        }

        setRound({ assignments, civilWord, imposterWord, mode });
        setRevealIdx(0);
        setVotes(Object.fromEntries(names.map(n => [n, 0])));
        setScreen("reveal");
    }

    /* ----- terminer & enregistrer dans l'historique ----- */
    function finishGame(accusedName) {
        const a = round.assignments;
        const accused = a.find(x => x.name === accusedName);
        const baddies = a.filter(x => x.role === "imposter" || x.role === "spy");
        const caught = accused && (accused.role === "imposter" || accused.role === "spy");
        const civilsWin = caught;

        setHistory(h => [{
            id: Date.now(),
            date: new Date().toLocaleString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }),
            mode: MODES[round.mode].name,
            players: a.length,
            civilWord: round.civilWord,
            imposterWord: round.mode === "spy" ? "—" : round.imposterWord,
            baddies: baddies.map(b => b.name),
            accused: accusedName,
            civilsWin,
        }, ...h].slice(0, 30));
    }

    /* ============================================================
       RENDER PAR ÉCRAN
       ============================================================ */
    let body = null;

    /* ---------- ACCUEIL ---------- */
    if (screen === "home") {
        body = (
            <div className="slideUp" style={{ textAlign: "center", paddingTop: 30 }}>
                <div className="floatY" style={{ fontSize: 84, lineHeight: 1, marginBottom: 4 }}>🕵️</div>
                <div style={{
                    fontFamily: FONT, fontWeight: 800, fontSize: 52, lineHeight: 1, color: C.ink,
                    letterSpacing: -1,
                }}>UNDER<span style={{ color: C.pink }}>COVER</span></div>
                <p style={{ color: C.sub, marginTop: 14, fontSize: 16, maxWidth: 320, marginInline: "auto" }}>
                    Tout le monde a le même mot… sauf un. Donnez vos indices, et démasquez l'imposteur. 🎭
                </p>

                <div style={{ marginTop: 38, display: "flex", flexDirection: "column", gap: 14 }}>
                    <Btn color={C.pink} onClick={() => setScreen("setup")}><Play size={22} /> Nouvelle partie</Btn>
                    <Btn color={C.cyan} ghost onClick={() => setScreen("history")}><History size={20} /> Historique</Btn>
                </div>

                <div style={{ marginTop: 34, display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
                    <Pill color={C.lime}>{WORD_PAIRS.length} paires de mots</Pill>
                    <Pill color={C.amber}>4 modes</Pill>
                    <Pill color={C.cyan}>4–20 joueurs</Pill>
                </div>
            </div>
        );
    }

    /* ---------- SETUP ---------- */
    if (screen === "setup") {
        const tooFew = cleanPlayers.length < M.minP;
        const noRoomPlayers = cleanPlayers.length === 0;
        const canStart = !tooFew && !noRoomPlayers && (mode !== "custom" || (customCivil.trim() && customImposter.trim()));
        body = (
            <div className="slideUp">
                <Header title="Configurer" onBack={() => setScreen("home")} />
                {room && (
                    <div style={{ textAlign: "center", marginBottom: 16 }}>
                        <Pill color={C.amber}>Room {room}</Pill>
                    </div>
                )}

                {/* Choix du mode */}
                <div style={{ fontFamily: FONT, fontWeight: 800, color: C.ink, marginBottom: 10 }}>Mode de jeu</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 22 }}>
                    {Object.values(MODES).map((m) => {
                        const Icon = m.icon; const active = mode === m.id;
                        return (
                            <button key={m.id} className="tap" onClick={() => setMode(m.id)}
                                    style={{
                                        textAlign: "left", padding: 14, borderRadius: 18, cursor: "pointer",
                                        background: active ? m.accent : C.card,
                                        border: `2px solid ${active ? m.accent : C.cardEdge}`,
                                        color: active ? "#160a26" : C.ink,
                                        boxShadow: active ? `0 8px 22px ${m.accent}55` : "none",
                                    }}>
                                <Icon size={22} />
                                <div style={{ fontFamily: FONT, fontWeight: 800, marginTop: 6 }}>{m.name}</div>
                                <div style={{ fontSize: 11.5, opacity: .8, marginTop: 2, lineHeight: 1.3 }}>{m.desc}</div>
                            </button>
                        );
                    })}
                </div>

                {/* Mots personnalisés */}
                {mode === "custom" && (
                    <div className="pop" style={{ marginBottom: 22 }}>
                        <div style={{ fontFamily: FONT, fontWeight: 800, color: C.ink, marginBottom: 10 }}>Vos mots</div>
                        <Field value={customCivil} onChange={setCustomCivil} placeholder="Mot des civils (ex: Plage)" color={C.lime} />
                        <div style={{ height: 10 }} />
                        <Field value={customImposter} onChange={setCustomImposter} placeholder="Mot de l'imposteur (ex: Piscine)" color={C.pink} />
                    </div>
                )}

                {/* Joueurs (depuis la room WebSocket) */}
                <div className="flex items-center justify-between" style={{ marginBottom: 10 }}>
                    <div style={{ fontFamily: FONT, fontWeight: 800, color: C.ink, display: "flex", alignItems: "center", gap: 8 }}>
                        <Users size={18} />
                        Joueurs de la room <span style={{ color: C.sub, fontWeight: 600 }}>({cleanPlayers.length})</span>
                    </div>
                    <Pill color={tooFew ? C.danger : C.lime}>min. {M.minP}</Pill>
                </div>

                {noRoomPlayers ? (
                    <div style={{
                        textAlign: "center", padding: "24px 16px", background: C.card,
                        border: `1.5px dashed ${C.cardEdge}`, borderRadius: 18, color: C.sub,
                    }}>
                        <Users size={32} style={{ marginInline: "auto", opacity: 0.6 }} />
                        <p style={{ marginTop: 12, fontFamily: FONT, fontWeight: 700 }}>
                            Aucun joueur dans la room.<br />Rejoins le lobby et attends que tout le monde soit connecté.
                        </p>
                    </div>
                ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                        {roomPlayers.map((p, i) => (
                            <div key={p.id || p.username} style={{
                                display: "flex", gap: 12, alignItems: "center", background: C.card,
                                border: `1.5px solid ${C.cardEdge}`, borderRadius: 14, padding: "12px 14px",
                            }}>
                                <div style={{
                                    width: 34, height: 34, flexShrink: 0, borderRadius: 12, background: C.bg3,
                                    color: C.sub, display: "flex", alignItems: "center", justifyContent: "center",
                                    fontFamily: FONT, fontWeight: 800, fontSize: 14,
                                }}>{i + 1}</div>
                                <span style={{ flex: 1, color: C.ink, fontFamily: FONT, fontWeight: 700 }}>{p.username}</span>
                                {p.isHost && (
                                    <span style={{ display: "flex", alignItems: "center", gap: 4, color: C.amber, fontSize: 12, fontWeight: 800 }}>
                                        <Crown size={14} /> Hôte
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                <p style={{ marginTop: 12, color: C.sub, fontSize: 13, textAlign: "center", lineHeight: 1.4 }}>
                    Les joueurs sont synchronisés depuis la room. Invite tes amis avec le code, puis lance la partie.
                </p>

                <div style={{ marginTop: 22 }}>
                    <Btn color={M.accent} disabled={!canStart} onClick={startGame}>
                        <Shuffle size={20} />
                        {noRoomPlayers ? "En attente de joueurs…" : tooFew ? `Il faut ${M.minP} joueurs min.` : "Distribuer les mots"}
                    </Btn>
                </div>
            </div>
        );
    }

    /* ---------- RÉVÉLATION ---------- */
    if (screen === "reveal" && round) {
        const a = round.assignments;
        const cur = a[revealIdx];
        body = <RevealScreen
            cur={cur}
            index={revealIdx}
            total={a.length}
            onNext={() => {
                if (revealIdx + 1 < a.length) setRevealIdx(revealIdx + 1);
                else setScreen("clues");
            }}
        />;
    }

    /* ---------- INDICES ---------- */
    if (screen === "clues" && round) {
        const order = round.assignments.map(x => x.name); // ordre = ordre de distribution
        body = (
            <div className="slideUp">
                <Header title="Phase d'indices" onBack={() => setScreen("reveal")} />
                <div style={{
                    background: C.card, border: `1.5px solid ${C.cardEdge}`, borderRadius: 22, padding: 20, textAlign: "center",
                }}>
                    <Sparkles size={30} color={C.amber} style={{ marginInline: "auto" }} />
                    <p style={{ color: C.sub, marginTop: 10, lineHeight: 1.45 }}>
                        Chacun son tour, donnez <b style={{ color: C.ink }}>un seul indice</b> sur votre mot — à voix haute,
                        sans jamais le dire en entier. L'imposteur doit se fondre dans la masse. 🤫
                    </p>
                </div>

                <div style={{ fontFamily: FONT, fontWeight: 800, color: C.ink, margin: "20px 0 10px" }}>Ordre de parole</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {order.map((name, i) => (
                        <div key={i} style={{
                            display: "flex", alignItems: "center", gap: 12, background: C.card,
                            border: `1.5px solid ${C.cardEdge}`, borderRadius: 14, padding: "12px 14px",
                        }}>
                            <div style={{
                                width: 30, height: 30, borderRadius: 10, background: C.bg3, color: C.amber,
                                display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 800,
                            }}>{i + 1}</div>
                            <span style={{ color: C.ink, fontFamily: FONT, fontWeight: 700 }}>{name}</span>
                        </div>
                    ))}
                </div>

                <div style={{ marginTop: 22 }}>
                    <Btn color={C.cyan} onClick={() => setScreen("vote")}><Vote size={20} /> Passer au vote</Btn>
                </div>
            </div>
        );
    }

    /* ---------- VOTE ---------- */
    if (screen === "vote" && round) {
        const names = round.assignments.map(x => x.name);
        const totalVotes = Object.values(votes).reduce((s, v) => s + v, 0);
        const max = Math.max(0, ...Object.values(votes));
        const leaders = names.filter(n => votes[n] === max && max > 0);
        body = (
            <div className="slideUp">
                <Header title="Compteur de votes" onBack={() => setScreen("clues")} />
                <p style={{ color: C.sub, textAlign: "center", marginBottom: 16, fontSize: 14 }}>
                    Touchez <b style={{ color: C.ink }}>+</b> à chaque vote reçu. {totalVotes} vote{totalVotes > 1 ? "s" : ""} comptabilisé{totalVotes > 1 ? "s" : ""}.
                </p>

                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {names.map((name) => {
                        const v = votes[name] || 0;
                        const lead = max > 0 && v === max;
                        return (
                            <div key={name} style={{
                                display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", borderRadius: 16,
                                background: lead ? `${C.pink}22` : C.card, border: `1.5px solid ${lead ? C.pink : C.cardEdge}`,
                            }}>
                                <span style={{ flex: 1, color: C.ink, fontFamily: FONT, fontWeight: 700, fontSize: 16 }}>{name}</span>
                                <button className="tap" onClick={() => setVotes(s => ({ ...s, [name]: Math.max(0, (s[name] || 0) - 1) }))}
                                        style={voteBtn(C.cardEdge, C.sub)}><Minus size={18} /></button>
                                <span style={{
                                    width: 34, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 22,
                                    color: lead ? C.pink : C.ink,
                                }}>{v}</span>
                                <button className="tap" onClick={() => setVotes(s => ({ ...s, [name]: (s[name] || 0) + 1 }))}
                                        style={voteBtn(C.pink, "#160a26")}><Plus size={18} /></button>
                            </div>
                        );
                    })}
                </div>

                <div style={{ marginTop: 22, display: "flex", flexDirection: "column", gap: 10 }}>
                    <Btn color={C.amber} disabled={leaders.length !== 1}
                         onClick={() => { finishGame(leaders[0]); setScreen("results"); }}>
                        <Trophy size={20} />
                        {leaders.length === 0 ? "Ajoutez des votes" : leaders.length > 1 ? "Égalité — départagez" : `Accuser ${leaders[0]}`}
                    </Btn>
                    <Btn color={C.sub} ghost onClick={() => setVotes(Object.fromEntries(names.map(n => [n, 0])))}>
                        <RotateCcw size={18} /> Réinitialiser les votes
                    </Btn>
                </div>
            </div>
        );
    }

    /* ---------- RÉSULTATS ---------- */
    if (screen === "results" && round) {
        const last = history[0];
        const a = round.assignments;
        const civilsWin = last?.civilsWin;
        body = (
            <div className="slideUp" style={{ position: "relative" }}>
                <Confetti color={civilsWin ? C.lime : C.pink} />
                <div style={{ textAlign: "center", paddingTop: 6 }}>
                    <div className="pop" style={{ fontSize: 70, lineHeight: 1 }}>{civilsWin ? "🎉" : "😈"}</div>
                    <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: civilsWin ? C.lime : C.pink, marginTop: 4 }}>
                        {civilsWin ? "Les civils gagnent !" : "L'imposteur s'échappe !"}
                    </div>
                    <p style={{ color: C.sub, marginTop: 6 }}>
                        {last?.accused} était <b style={{ color: C.ink }}>{civilsWin ? "bien le traître" : "innocent"}</b>.
                    </p>
                </div>

                {/* mots */}
                <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
                    <WordCard label="Mot des civils" word={round.civilWord} color={C.cyan} />
                    {round.mode !== "spy" && <WordCard label="Mot imposteur" word={round.imposterWord} color={C.pink} />}
                    {round.mode === "spy" && <WordCard label="Espion" word="Aucun mot" color={C.amber} />}
                </div>

                {/* rôles */}
                <div style={{ fontFamily: FONT, fontWeight: 800, color: C.ink, margin: "20px 0 10px" }}>Les rôles révélés</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {a.map((x) => <RoleRow key={x.name} a={x} accused={last?.accused} />)}
                </div>

                <div style={{ marginTop: 22, display: "flex", flexDirection: "column", gap: 10 }}>
                    <Btn color={C.lime} onClick={() => { setScreen("setup"); }}><Play size={20} /> Rejouer</Btn>
                    <Btn color={C.cyan} ghost onClick={() => setScreen("home")}>Accueil</Btn>
                </div>
            </div>
        );
    }

    /* ---------- HISTORIQUE ---------- */
    if (screen === "history") {
        body = (
            <div className="slideUp">
                <Header title="Historique" onBack={() => setScreen("home")}
                        right={history.length > 0 && (
                            <button className="tap" onClick={() => setHistory([])}
                                    style={{ width: 44, height: 44, borderRadius: 16, border: `1.5px solid ${C.cardEdge}`, background: C.card, color: C.danger, display: "flex", alignItems: "center", justifyContent: "center" }}>
                                <Trash2 size={18} />
                            </button>
                        )} />
                {history.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "60px 20px", color: C.sub }}>
                        <Ghost size={48} style={{ marginInline: "auto", opacity: .6 }} />
                        <p style={{ marginTop: 14 }}>Aucune partie pour l'instant.<br />Lancez-en une, ça revient ici. 👀</p>
                    </div>
                ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                        {history.map((h) => (
                            <div key={h.id} style={{ background: C.card, border: `1.5px solid ${C.cardEdge}`, borderRadius: 18, padding: 16 }}>
                                <div className="flex items-center justify-between">
                                    <Pill color={h.civilsWin ? C.lime : C.pink}>{h.civilsWin ? "Civils" : "Imposteur"}</Pill>
                                    <span style={{ color: C.sub, fontSize: 12 }}>{h.date}</span>
                                </div>
                                <div style={{ color: C.ink, fontFamily: FONT, fontWeight: 700, marginTop: 10 }}>
                                    {h.mode} · {h.players} joueurs
                                </div>
                                <div style={{ color: C.sub, fontSize: 13.5, marginTop: 4 }}>
                                    Mot civils : <b style={{ color: C.ink }}>{h.civilWord}</b> · Imposteur : <b style={{ color: C.ink }}>{h.imposterWord}</b>
                                </div>
                                <div style={{ color: C.sub, fontSize: 13.5, marginTop: 2 }}>
                                    Traître(s) : <b style={{ color: C.ink }}>{h.baddies.join(", ")}</b> · Accusé : <b style={{ color: C.ink }}>{h.accused}</b>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    }

    /* ============================================================
       LAYOUT  (cadre type téléphone)
       ============================================================ */
    return (
        <div style={{
            minHeight: "100vh", width: "100%", display: "flex", justifyContent: "center",
            background: `radial-gradient(120% 80% at 50% -10%, ${C.bg3} 0%, ${C.bg2} 40%, ${C.bg1} 100%)`,
            fontFamily: FONT,
        }}>
            <GlobalStyle />
            <div style={{ width: "100%", maxWidth: 440, padding: "26px 20px 40px", position: "relative" }}>
                {body}
            </div>
        </div>
    );
}

/* ============================================================
   SOUS-COMPOSANTS
   ============================================================ */
function Field({ value, onChange, placeholder, color }) {
    return (
        <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
               style={{
                   width: "100%", background: C.card, border: `1.5px solid ${color}`, color: C.ink,
                   borderRadius: 14, padding: "13px 14px", fontFamily: FONT, fontSize: 16, outline: "none",
               }} />
    );
}

function voteBtn(bg, fg) {
    return {
        width: 40, height: 40, borderRadius: 13, border: "none", background: bg, color: fg,
        display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
    };
}

function WordCard({ label, word, color }) {
    return (
        <div style={{ flex: 1, background: C.card, border: `1.5px solid ${color}`, borderRadius: 18, padding: 16, textAlign: "center" }}>
            <div style={{ fontSize: 11, letterSpacing: 1, textTransform: "uppercase", color }}>{label}</div>
            <div style={{ fontFamily: FONT, fontWeight: 800, color: C.ink, fontSize: 20, marginTop: 6 }}>{word}</div>
        </div>
    );
}

function RoleRow({ a, accused }) {
    const info = {
        civil: { txt: "Civil", color: C.cyan, Icon: Check },
        imposter: { txt: "Imposteur", color: C.pink, Icon: Skull },
        spy: { txt: "Espion", color: C.amber, Icon: EyeOff },
    }[a.role];
    const { Icon } = info;
    const wasAccused = accused === a.name;
    return (
        <div style={{
            display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 14,
            background: C.card, border: `1.5px solid ${wasAccused ? C.amber : C.cardEdge}`,
        }}>
            <div style={{ width: 32, height: 32, borderRadius: 10, background: `${info.color}22`, color: info.color, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon size={17} />
            </div>
            <span style={{ flex: 1, color: C.ink, fontFamily: FONT, fontWeight: 700 }}>{a.name}</span>
            {wasAccused && <Pill color={C.amber}>accusé</Pill>}
            <span style={{ color: info.color, fontFamily: FONT, fontWeight: 800, fontSize: 13 }}>{info.txt}</span>
        </div>
    );
}

function Confetti({ color }) {
    const bits = useMemo(() => Array.from({ length: 40 }, () => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.6,
        dur: 1.6 + Math.random() * 1.4,
        size: 6 + Math.random() * 8,
        c: pick([color, C.amber, C.cyan, C.lime, C.pink]),
        r: Math.random() * 360,
    })), [color]);
    return (
        <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 5 }}>
            {bits.map((b, i) => (
                <span key={i} style={{
                    position: "absolute", top: -20, left: `${b.left}%`, width: b.size, height: b.size * 0.5,
                    background: b.c, borderRadius: 2, transform: `rotate(${b.r}deg)`,
                    animation: `confettiFall ${b.dur}s ${b.delay}s ease-in forwards`,
                }} />
            ))}
        </div>
    );
}

/* ---------- Écran de révélation (carte qui se retourne) ---------- */
function RevealScreen({ cur, index, total, onNext }) {
    const [flipped, setFlipped] = useState(false);
    useEffect(() => { setFlipped(false); }, [index]);

    const roleStyle = {
        civil: { tag: "CIVIL", color: C.cyan, sub: "Mémorise ton mot et reste discret." },
        imposter: { tag: "IMPOSTEUR 😈", color: C.pink, sub: "Mot proche… fais semblant de l'avoir aussi !" },
        spy: { tag: "ESPION 🕶️", color: C.amber, sub: "Aucun mot. Bluffe et devine celui des autres." },
    }[cur.role];

    return (
        <div className="slideUp">
            <Header title={`Révélation ${index + 1}/${total}`} />
            <p style={{ textAlign: "center", color: C.sub, marginBottom: 18 }}>
                Passe le téléphone à <b style={{ color: C.ink, fontSize: 18 }}>{cur.name}</b>, puis touche la carte.
            </p>

            <div className="flip-wrap" style={{ position: "relative", height: 340 }}
                 onClick={() => setFlipped(true)}>
                <div className={`flip-inner ${flipped ? "flipped" : ""}`} style={{ position: "relative", width: "100%", height: "100%" }}>
                    {/* FACE AVANT */}
                    <div className="flip-face tap" style={{
                        borderRadius: 28, background: `linear-gradient(160deg, ${C.bg3}, ${C.card})`,
                        border: `2px solid ${C.cardEdge}`, display: "flex", flexDirection: "column",
                        alignItems: "center", justifyContent: "center", gap: 14, cursor: "pointer",
                    }}>
                        <Hand size={54} color={C.amber} className="floatY" />
                        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 24, color: C.ink }}>{cur.name}</div>
                        <Pill color={C.amber}>Touche pour voir ton mot</Pill>
                    </div>

                    {/* FACE ARRIÈRE */}
                    <div className="flip-face flip-back" style={{
                        borderRadius: 28, background: `linear-gradient(160deg, ${roleStyle.color}18, ${C.card})`,
                        border: `2px solid ${roleStyle.color}`, display: "flex", flexDirection: "column",
                        alignItems: "center", justifyContent: "center", padding: 24, textAlign: "center",
                        boxShadow: `0 18px 50px ${roleStyle.color}33`,
                    }}>
            <span className="glow" style={{ color: roleStyle.color, fontFamily: FONT, fontWeight: 800, letterSpacing: 2, fontSize: 14 }}>
              {roleStyle.tag}
            </span>
                        <div style={{
                            fontFamily: FONT, fontWeight: 800, fontSize: cur.word ? 44 : 30, color: C.ink, margin: "12px 0",
                            lineHeight: 1.05,
                        }}>
                            {cur.word || "🤐 Aucun mot"}
                        </div>
                        <p style={{ color: C.sub, fontSize: 14, maxWidth: 260 }}>{roleStyle.sub}</p>
                    </div>
                </div>
            </div>

            <div style={{ marginTop: 22 }}>
                <Btn color={flipped ? C.lime : C.cardEdge} disabled={!flipped} onClick={onNext}>
                    {index + 1 < total ? <>J'ai vu — joueur suivant <ChevronRight size={20} /></> : <>Tout le monde a vu <ArrowRight size={20} /></>}
                </Btn>
            </div>
        </div>
    );
}
