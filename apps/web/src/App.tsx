// Menu fixo e mapa de rotas do site: cada endereço abre uma página
import { Route, Routes } from "react-router-dom";

import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Perguntas from "./pages/Perguntas";
import Quiz from "./pages/Quiz";
import Temas from "./pages/Temas";

export default function App() {
  return (
    <>
      <Navbar />

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/temas" element={<Temas />} />
          <Route path="/perguntas" element={<Perguntas />} />
          {/* :temaId é a parte variável, ex.: /quiz/2 */}
          <Route path="/quiz/:temaId" element={<Quiz />} />
          {/* Qualquer outro endereço */}
          <Route path="*" element={<h1>Página não encontrada</h1>} />
        </Routes>
      </main>
    </>
  );
}
