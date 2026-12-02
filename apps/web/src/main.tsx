// Ponto de entrada do site: liga o React na div "root" do index.html
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

// Estilos do Bootstrap primeiro, depois os nossos
import "bootstrap/dist/css/bootstrap.min.css";
import "./index.css";

import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {/* BrowserRouter permite trocar de tela pelo endereço */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
