import { Routes, Route } from 'react-router-dom'

import Navbar from './components/Navbar'
import Home from './pages/Home'
import Temas from './pages/Temas'
import Perguntas from './pages/Perguntas'
import Quiz from './pages/Quiz'

function App() {
  return (
    <>
      <Navbar />

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/temas" element={<Temas />} />
          <Route path="/perguntas" element={<Perguntas />} />
          <Route path="/quiz/:temaId" element={<Quiz />} />
          <Route path="*" element={<h1>Página não encontrada</h1>} />
        </Routes>
      </main>
    </>
  )
}

export default App
