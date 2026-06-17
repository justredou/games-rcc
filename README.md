# 🎉 FÊTE BOX

Une plateforme de jeux de soirée à jouer en se passant **un seul téléphone**.
Trois jeux inclus :

- 🎭 **Mime & Tabou** — mime le mot *ou* décris-le sans dire les mots interdits (équipes, chrono, score).
- 🕵️ **Codenames** — grille 5×5, deux équipes, maître-espion, et l'assassin à éviter.
- 😈 **Undercover** — tout le monde a le même mot… sauf l'imposteur. Trouvez-le.

Fait avec **React + Vite**.

---

## 🚀 Lancer le projet

Il te faut **Node.js** installé (version 18 ou plus) : https://nodejs.org

Ensuite, dans un terminal, place-toi dans le dossier du projet et tape :

```bash
npm install      # installe les dépendances (à faire une seule fois)
npm run dev      # lance l'appli en mode développement
```

Le terminal affiche une adresse du type `http://localhost:5173`.
Ouvre-la dans ton navigateur. 🎮

### 📱 Jouer sur ton téléphone (même wifi)

Quand tu lances `npm run dev`, une adresse « Network » apparaît aussi
(ex. `http://192.168.x.x:5173`). Ouvre cette adresse sur ton téléphone
(connecté au même wifi que l'ordinateur) et tu joues directement dessus.

---

## 📦 Créer la version finale (build)

```bash
npm run build      # génère le dossier dist/ optimisé
npm run preview    # teste la version finale en local
```

Le dossier `dist/` peut être mis en ligne sur n'importe quel hébergeur statique
(Netlify, Vercel, GitHub Pages, etc.).

---

## 🗂️ Structure

```
fete-box/
├── index.html          # page d'entrée
├── package.json        # dépendances et scripts
├── vite.config.js      # configuration Vite
└── src/
    ├── main.jsx        # point de départ React
    ├── FeteBox.jsx     # ⭐ la plateforme (les 3 jeux) — affichée par défaut
    └── Undercover.jsx  # version complète d'Undercover (avec historique)
```

> Par défaut, l'appli affiche **FÊTE BOX** (les 3 jeux).
> Pour lancer uniquement la version complète d'Undercover, ouvre `src/main.jsx`
> et change l'import vers `./Undercover.jsx`.

---

## ✏️ Ajouter tes propres mots

Tout est en haut des fichiers, facile à modifier :

- **Mime & Tabou** → tableau `MT_CARDS` dans `src/FeteBox.jsx`
  ```js
  { word: "Pizza", taboo: ["Italie", "Fromage", "Pâte", "Tomate"] },
  ```
- **Codenames** → tableau `CN_WORDS` dans `src/FeteBox.jsx`
  ```js
  "Avocat", "Banque", "Étoile", ...
  ```
- **Undercover** → tableau `UC_PAIRS` (dans `FeteBox.jsx`) ou `WORD_PAIRS`
  (dans `Undercover.jsx`)
  ```js
  ["Chat", "Chien"], ["Coca", "Pepsi"], ...
  ```

---

## 📲 Et pour une vraie appli Android / iOS ?

Ce projet est en React (web). Pour en faire une appli installable, deux options
simples :

1. **PWA** — l'appli web peut être « ajoutée à l'écran d'accueil » depuis le
   navigateur du téléphone (Safari/Chrome → Partager → Sur l'écran d'accueil).
2. **Portage React Native (Expo)** — toute la logique des jeux (distribution des
   rôles, votes, chrono, grille Codenames) est réutilisable. Si tu veux, je peux
   te générer la version Expo prête à compiler.

Amuse-toi bien ! 🥳
