// Janela de cadastro de tema
import { useState } from "react";
import type { FormEvent } from "react";
import { Button, Form, Modal } from "react-bootstrap";
import type { Tema } from "@quiz/tipos";
import { api } from "../services/api";
import { mensagemErro } from "../services/mensagemErro";

interface Props {
  aberto: boolean;
  onClose: () => void;
  onCriado: (tema: Tema) => void; // avisa a página para colocar o tema na lista
}

export default function TemaModal({ aberto, onClose, onCriado }: Props) {
  const [nome, setNome] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  // Fecha e limpa o formulário (não fecha no meio do envio)
  function fechar() {
    if (salvando) return;
    setNome("");
    setErro("");
    onClose();
  }

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    // Impede o navegador de recarregar a página
    evento.preventDefault();
    if (salvando || !nome.trim()) return;

    setErro("");
    setSalvando(true);
    try {
      const resposta = await api.post<Tema>("/temas", { nome: nome.trim() });
      onCriado(resposta.data);
      setNome("");
      onClose();
    } catch (problema) {
      // Ex.: tema repetido → mensagem que veio da API
      setErro(mensagemErro(problema, "Não foi possível cadastrar o tema."));
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Modal show={aberto} onHide={fechar} backdrop={salvando ? "static" : true} keyboard={!salvando} centered>
      <Form onSubmit={salvar}>
        <Modal.Header closeButton={!salvando}>
          <Modal.Title>Cadastrar tema</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <Form.Group controlId="nomeTema">
            <Form.Label>Nome do tema</Form.Label>
            <Form.Control
              type="text"
              value={nome}
              onChange={(evento) => setNome(evento.target.value)}
              placeholder="Ex.: TypeScript"
              required
              disabled={salvando}
            />
          </Form.Group>

          {erro && <p className="text-danger" role="alert">{erro}</p>}
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={fechar} disabled={salvando}>
            Cancelar
          </Button>
          <Button type="submit" disabled={salvando || !nome.trim()}>
            {salvando ? "Salvando..." : "Cadastrar"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
