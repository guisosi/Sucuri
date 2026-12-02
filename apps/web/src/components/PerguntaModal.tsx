import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button, Form, Modal } from 'react-bootstrap'
import type { Pergunta, PerguntaListada, Tema } from '@quiz/tipos'
import { api } from '../services/api'
import { mensagemErro } from '../services/mensagemErro'

interface Props {
  temas: Tema[]
  pergunta: PerguntaListada | null
  temaInicial: string
  onClose: () => void
  onSalva: (pergunta: PerguntaListada) => void
}

export default function PerguntaModal({ temas, pergunta, temaInicial, onClose, onSalva }: Props) {
  const [temaId, setTemaId] = useState(String(pergunta?.tema_id ?? temaInicial))
  const [enunciado, setEnunciado] = useState(pergunta?.enunciado ?? '')
  const [alternativas, setAlternativas] = useState([
    pergunta?.alternativa_1 ?? '',
    pergunta?.alternativa_2 ?? '',
    pergunta?.alternativa_3 ?? '',
  ])
  const [correta, setCorreta] = useState(String(pergunta?.correta ?? ''))
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')

  function fechar() {
    if (!salvando) onClose()
  }

  async function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (salvando) return
    setErro('')

    const textos = alternativas.map(texto => texto.trim())
    if (!temaId || !enunciado.trim() || textos.some(texto => !texto) || !correta) {
      setErro('Preencha todos os campos e selecione a alternativa correta.')
      return
    }
    if (new Set(textos.map(texto => texto.toLowerCase())).size !== 3) {
      setErro('As três alternativas devem ser diferentes.')
      return
    }

    const dados: Omit<Pergunta, 'id'> = {
      tema_id: Number(temaId),
      enunciado: enunciado.trim(),
      alternativa_1: textos[0],
      alternativa_2: textos[1],
      alternativa_3: textos[2],
      correta: Number(correta),
    }

    setSalvando(true)
    try {
      const response = pergunta
        ? await api.put<PerguntaListada>(`/perguntas/${pergunta.id}`, dados)
        : await api.post<PerguntaListada>('/perguntas', dados)
      onSalva(response.data)
    } catch (problema) {
      setErro(mensagemErro(problema, 'Não foi possível salvar a pergunta. Tente novamente.'))
    } finally {
      setSalvando(false)
    }
  }

  return (
    <Modal show onHide={fechar} backdrop={salvando ? 'static' : true} keyboard={!salvando} centered aria-labelledby="pergunta-modal-titulo">
      <Form onSubmit={salvar}>
        <Modal.Header closeButton={!salvando}>
          <Modal.Title id="pergunta-modal-titulo">{pergunta ? 'Editar pergunta' : 'Nova pergunta'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <fieldset disabled={salvando} className="d-grid gap-3">
            <Form.Group controlId="pergunta-tema">
              <Form.Label>Tema</Form.Label>
              <Form.Select value={temaId} onChange={event => setTemaId(event.target.value)} required>
                <option value="">Selecione um tema</option>
                {temas.map(tema => <option key={tema.id} value={tema.id}>{tema.nome}</option>)}
              </Form.Select>
            </Form.Group>
            <Form.Group controlId="pergunta-enunciado">
              <Form.Label>Enunciado</Form.Label>
              <Form.Control as="textarea" rows={3} value={enunciado} onChange={event => setEnunciado(event.target.value)} required />
            </Form.Group>
            {alternativas.map((texto, index) => (
              <Form.Group controlId={`pergunta-alternativa-${index + 1}`} key={index}>
                <Form.Label>Alternativa {index + 1}</Form.Label>
                <Form.Control value={texto} onChange={event => setAlternativas(atual => atual.map((valor, posicao) => posicao === index ? event.target.value : valor))} required />
              </Form.Group>
            ))}
            <Form.Group controlId="pergunta-correta">
              <Form.Label>Alternativa correta</Form.Label>
              <Form.Select value={correta} onChange={event => setCorreta(event.target.value)} required>
                <option value="">Selecione a resposta correta</option>
                {[1, 2, 3].map(numero => <option key={numero} value={numero}>Alternativa {numero}</option>)}
              </Form.Select>
            </Form.Group>
          </fieldset>
          {erro && <p className="text-danger mt-3" role="alert">{erro}</p>}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={fechar} disabled={salvando}>Cancelar</Button>
          <Button type="submit" disabled={salvando}>{salvando ? 'Salvando...' : 'Salvar'}</Button>
        </Modal.Footer>
      </Form>
    </Modal>
  )
}
