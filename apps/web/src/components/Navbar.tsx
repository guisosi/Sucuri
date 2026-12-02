// Menu do topo, aparece em todas as telas
import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <header>
      <Link to="/">Sucuri</Link>

      <nav>
        <Link to="/">Início</Link>
        <Link to="/temas">Temas</Link>
        <Link to="/perguntas">Perguntas</Link>
      </nav>
    </header>
  );
}
