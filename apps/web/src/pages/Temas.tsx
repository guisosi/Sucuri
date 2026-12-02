import { useEffect, useState } from 'react'
import type { Tema } from '@quiz/tipos'
import TemaModal from '../components/TemaModal'
import BotaoRemover from '../components/BotaoRemover'
import { Button } from 'react-bootstrap'

import { api } from '../services/api'
import { mensagemErro } from '../services/mensagemErro'

function Temas() {
  const [temas, setTemas] = useState<Tema[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false)
  const [erro, setErro] = useState('');
  const [erroRemocao, setErroRemocao] = useState('');
  const [removendoId, setRemovendoId] = useState<number | null>(null);

  async function removerTema(tema: Tema) {
    if (removendoId !== null) return
    if (!window.confirm(`Remover o tema "${tema.nome}"? Esta ação não pode ser desfeita.`)) return

    setErroRemocao('')
    setRemovendoId(tema.id)

    try {
      await api.delete(`/temas/${tema.id}`)
      setTemas(atual => atual.filter(item => item.id !== tema.id))
    } catch (problema) {
      setErroRemocao(mensagemErro(problema, 'Não foi possível remover o tema. Tente novamente.'))
    } finally {
      setRemovendoId(null)
    }
  }

  useEffect(() => {
    async function carregarTemas() {
      try {
        const response = await api.get<Tema[]>('/temas')

        setTemas(response.data)
      } catch (problema) {
        setErro(mensagemErro(problema, 'Não foi possível carregar os temas.'))
      } finally {
        setLoading(false)
      }
    }

    carregarTemas()
  }, [])

  if (loading) {
    return <p>Carregando temas...</p>
  }

  if (erro) {
    return <p>{erro}</p>
  }

  return (
    <section>
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-3">
        <h1 className="mb-0">Temas disponíveis</h1>
        <Button className="ms-auto" onClick={() => setShowModal(true)}>
          Novo tema
        </Button>
      </div>

      {erroRemocao && <p className="text-danger" role="alert">{erroRemocao}</p>}

      {temas.length === 0 && (
        <p>Nenhum tema cadastrado.</p>
      )}

      {temas.length > 0 && (
        <div className="app-lista-rolavel" role="region" aria-label="Lista de temas" tabIndex={0}>
          {temas.map(tema => (
            <article key={tema.id} className="d-flex align-items-center justify-content-between flex-wrap gap-3">
              <h2 className="mb-0">{tema.nome}</h2>
              <BotaoRemover
                onRemover={() => removerTema(tema)}
                removendo={removendoId === tema.id}
                disabled={removendoId !== null}
                nomeItem={`tema ${tema.nome}`}
              />
            </article>
          ))}
        </div>
      )}

      <TemaModal
        show={showModal}
        onClose={() => setShowModal(false)}
        onCriado={tema => setTemas(atual => [...atual, tema])}
      />
    </section>
  )
}

export default Temas
