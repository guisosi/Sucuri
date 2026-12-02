import { useState } from 'react'
import type { FormEvent } from 'react'
import { Modal, Button, Form } from 'react-bootstrap'

import type { Tema } from '@quiz/tipos'
import { api } from '../services/api'
import { mensagemErro } from '../services/mensagemErro'

interface Props {
  show: boolean
  onClose: () => void
  onCriado: (tema: Tema) => void
}

export default function TemaModal({
  show,
  onClose,
  onCriado
}: Props) {

  const [nome, setNome] = useState('')
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  function handleClose() {
    if (salvando) return

    setNome('')
    setErro('')
    onClose()
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (salvando || !nome.trim()) return

    setErro('')
    setSalvando(true)

    try {
      const response = await api.post<Tema>('/temas', {
        nome: nome.trim()
      })

      onCriado(response.data)
      setNome('')
      onClose()

    } catch (problema) {
      setErro(mensagemErro(problema, 'Não foi possível cadastrar o tema.'))
    } finally {
      setSalvando(false)
    }
  }

  return (
    <Modal
      show={show}
      onHide={handleClose}
      backdrop={salvando ? 'static' : true}
      keyboard={!salvando}
      centered
    >
      <Form onSubmit={handleSubmit}>

        <Modal.Header closeButton={!salvando}>
          <Modal.Title>Cadastrar tema</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <Form.Group controlId="nomeTema">
            <Form.Label>Nome do tema</Form.Label>

            <Form.Control
              type="text"
              value={nome}
              onChange={e => setNome(e.target.value)}
              placeholder="Ex.: TypeScript"
              required
              disabled={salvando}
            />
          </Form.Group>

          {erro && <p className="text-danger" role="alert">{erro}</p>}
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose} disabled={salvando}>
            Cancelar
          </Button>

          <Button type="submit" disabled={salvando || !nome.trim()}>
            {salvando ? 'Salvando...' : 'Cadastrar'}
          </Button>
        </Modal.Footer>

      </Form>
    </Modal>
  )
}
