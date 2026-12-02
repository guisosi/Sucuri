import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Form } from 'react-bootstrap'
import type { PerguntaListada, Tema } from '@quiz/tipos'
import BotaoRemover from '../components/BotaoRemover'
import PerguntaModal from '../components/PerguntaModal'
import { api } from '../services/api'
import { mensagemErro } from '../services/mensagemErro'

export default function Perguntas() {
  const [perguntas, setPerguntas] = useState<PerguntaListada[]>([])
  const [temas, setTemas] = useState<Tema[]>([])
  const [temaFiltro, setTemaFiltro] = useState('')
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [erroRemocao, setErroRemocao] = useState('')
  const [removendoId, setRemovendoId] = useState<number | null>(null)
  const [modalAberto, setModalAberto] = useState(false)
  const [editando, setEditando] = useState<PerguntaListada | null>(null)
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    async function carregar() {
      try {
        const [lista, temasResponse] = await Promise.all([
          api.get<PerguntaListada[]>('/perguntas', { signal: controller.signal }),
          api.get<Tema[]>('/temas', { signal: controller.signal }),
        ])
        if (controller.signal.aborted) return
        setPerguntas(lista.data)
        setTemas(temasResponse.data)
      } catch (problema) {
        if (!controller.signal.aborted) setErro(mensagemErro(problema, 'Não foi possível carregar as perguntas.'))
      } finally {
        if (!controller.signal.aborted) setCarregando(false)
      }
    }
    carregar()
    return () => controller.abort()
  }, [tentativa])

  async function remover(pergunta: PerguntaListada) {
    if (removendoId !== null) return
    if (!window.confirm(`Remover a pergunta "${pergunta.enunciado}"? Esta ação não pode ser desfeita.`)) return
    setErroRemocao('')
    setRemovendoId(pergunta.id)
    try {
      await api.delete(`/perguntas/${pergunta.id}`)
      setPerguntas(atual => atual.filter(item => item.id !== pergunta.id))
    } catch (problema) {
      setErroRemocao(mensagemErro(problema, 'Não foi possível remover a pergunta. Tente novamente.'))
    } finally {
      setRemovendoId(null)
    }
  }

  function salvar(pergunta: PerguntaListada) {
    setPerguntas(atual => editando
      ? atual.map(item => item.id === pergunta.id ? pergunta : item)
      : [...atual, pergunta])
    setModalAberto(false)
  }

  const visiveis = perguntas.filter(pergunta => !temaFiltro || pergunta.tema_id === Number(temaFiltro))

  return (
    <section>
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-3">
        <h1 className="mb-0">Perguntas</h1>
        <Button className="ms-auto" disabled={carregando || !!erro || temas.length === 0 || removendoId !== null} onClick={() => { setEditando(null); setModalAberto(true) }}>Nova pergunta</Button>
      </div>
      {carregando ? <p role="status">Carregando perguntas...</p> : erro ? (
        <div>
          <p role="alert" className="text-danger">{erro}</p>
          <Button variant="outline-primary" onClick={() => { setErro(''); setCarregando(true); setTentativa(atual => atual + 1) }}>Tentar novamente</Button>
        </div>
      ) : (
        <>
          {temas.length === 0 && <p>Cadastre um <Link className="text-primary text-decoration-underline" to="/temas">tema</Link> antes de adicionar perguntas.</p>}
          <Form.Group controlId="filtro-tema" className="mb-3">
            <Form.Label>Filtrar por tema</Form.Label>
            <Form.Select value={temaFiltro} onChange={event => setTemaFiltro(event.target.value)}>
              <option value="">Todos os temas</option>
              {temas.map(tema => <option key={tema.id} value={tema.id}>{tema.nome}</option>)}
            </Form.Select>
          </Form.Group>
          <p role="status">{visiveis.length} pergunta(s) encontrada(s).</p>
          {erroRemocao && <p className="text-danger" role="alert">{erroRemocao}</p>}
          {visiveis.length === 0 && <p>{temaFiltro ? 'Nenhuma pergunta neste tema.' : 'Nenhuma pergunta cadastrada.'}</p>}
          {visiveis.length > 0 && (
            <div className="app-lista-rolavel" role="region" aria-label="Lista de perguntas" tabIndex={0}>
              {visiveis.map(pergunta => (
                <article key={pergunta.id}>
                  <p className="mb-1">{pergunta.tema_nome}</p>
                  <h2 className="app-texto-longo">{pergunta.enunciado}</h2>
                  <ol className="ps-4">
                    {[pergunta.alternativa_1, pergunta.alternativa_2, pergunta.alternativa_3].map((alternativa, index) => (
                      <li key={index} className="app-texto-longo">{alternativa}{pergunta.correta === index + 1 && <strong> — Correta</strong>}</li>
                    ))}
                  </ol>
                  <div className="d-flex flex-wrap gap-2">
                    <Button variant="outline-primary" disabled={removendoId !== null} aria-label={`Editar pergunta ${pergunta.enunciado}`} onClick={() => { setEditando(pergunta); setModalAberto(true) }}>Editar</Button>
                    <BotaoRemover nomeItem={`pergunta ${pergunta.enunciado}`} onRemover={() => remover(pergunta)} removendo={removendoId === pergunta.id} disabled={removendoId !== null} />
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
      {modalAberto && <PerguntaModal temas={temas} pergunta={editando} temaInicial={temaFiltro} onClose={() => setModalAberto(false)} onSalva={salvar} />}
    </section>
  )
}
