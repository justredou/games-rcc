import React from "react";
import ReactDOM from "react-dom/client";
import App from "./FeteBox.jsx";
// Pour lancer uniquement Undercover (version complète avec historique),
// remplace la ligne ci-dessus par :  import App from "./Undercover.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
