import { Link } from 'react-router-dom'

function Navbar() {
  return (
    <header>
      <Link to="/">Sucuri</Link>

      <nav>
        <Link to="/">Início</Link>
        <Link to="/temas">Temas</Link>
        <Link to="/perguntas">Perguntas</Link>
      </nav>
    </header>
  )
}

export default Navbar
