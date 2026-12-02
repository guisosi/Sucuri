// Janela de cadastro e edição de pergunta: com "pergunta" edita (PUT), sem ela cadastra (POST)
import { useState } from "react";
import type { FormEvent } from "react";
import { Button, Form, Modal } from "react-bootstrap";
import type { Pergunta, PerguntaListada, Tema } from "@quiz/tipos";
import { api } from "../services/api";
import { mensagemErro } from "../services/mensagemErro";

interface Props {
  temas: Tema[];
  pergunta: PerguntaListada | null; // null = pergunta nova
  temaInicial: string; // tema já escolhido no filtro da tela
  onClose: () => void;
  onSalva: (pergunta: PerguntaListada) => void;
}

export default function PerguntaModal({ temas, pergunta, temaInicial, onClose, onSalva }: Props) {
  // Na edição o formulário já começa com os dados da pergunta
  const [temaId, setTemaId] = useState(String(pergunta?.tema_id ?? temaInicial));
  const [enunciado, setEnunciado] = useState(pergunta?.enunciado ?? "");
  const [alternativas, setAlternativas] = useState([
    pergunta?.alternativa_1 ?? "",
    pergunta?.alternativa_2 ?? "",
    pergunta?.alternativa_3 ?? "",
  ]);
  const [correta, setCorreta] = useState(String(pergunta?.correta ?? ""));
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  function fechar() {
    if (!salvando) onClose();
  }

  // Troca só a alternativa da posição digitada
  function mudarAlternativa(posicao: number, texto: string) {
    setAlternativas((atual) => atual.map((valor, indice) => (indice === posicao ? texto : valor)));
  }

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (salvando) return;
    setErro("");

    // Mesmas regras da API, só para avisar antes; quem garante é a API
    const textos = alternativas.map((texto) => texto.trim());
    if (!temaId || !enunciado.trim() || textos.some((texto) => !texto) || !correta) {
      setErro("Preencha todos os campos e selecione a alternativa correta.");
      return;
    }
    if (new Set(textos.map((texto) => texto.toLowerCase())).size !== 3) {
      setErro("As três alternativas devem ser diferentes.");
      return;
    }

    const dados: Omit<Pergunta, "id"> = {
      tema_id: Number(temaId),
      enunciado: enunciado.trim(),
      alternativa_1: textos[0],
      alternativa_2: textos[1],
      alternativa_3: textos[2],
      correta: Number(correta),
    };

    setSalvando(true);
    try {
      const resposta = pergunta
        ? await api.put<PerguntaListada>(`/perguntas/${pergunta.id}`, dados)
        : await api.post<PerguntaListada>("/perguntas", dados);
      onSalva(resposta.data);
    } catch (problema) {
      setErro(mensagemErro(problema, "Não foi possível salvar a pergunta. Tente novamente."));
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Modal
      show
      onHide={fechar}
      backdrop={salvando ? "static" : true}
      keyboard={!salvando}
      centered
      aria-labelledby="pergunta-modal-titulo"
    >
      <Form onSubmit={salvar}>
        <Modal.Header closeButton={!salvando}>
          <Modal.Title id="pergunta-modal-titulo">{pergunta ? "Editar pergunta" : "Nova pergunta"}</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {/* fieldset desabilitado trava todos os campos durante o envio */}
          <fieldset disabled={salvando} className="d-grid gap-3">
            <Form.Group controlId="pergunta-tema">
              <Form.Label>Tema</Form.Label>
              <Form.Select value={temaId} onChange={(evento) => setTemaId(evento.target.value)} required>
                <option value="">Selecione um tema</option>
                {temas.map((tema) => (
                  <option key={tema.id} value={tema.id}>
                    {tema.nome}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>

            <Form.Group controlId="pergunta-enunciado">
              <Form.Label>Enunciado</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={enunciado}
                onChange={(evento) => setEnunciado(evento.target.value)}
                required
              />
            </Form.Group>

            {alternativas.map((texto, indice) => (
              <Form.Group controlId={`pergunta-alternativa-${indice + 1}`} key={indice}>
                <Form.Label>Alternativa {indice + 1}</Form.Label>
                <Form.Control
                  value={texto}
                  onChange={(evento) => mudarAlternativa(indice, evento.target.value)}
                  required
                />
              </Form.Group>
            ))}

            <Form.Group controlId="pergunta-correta">
              <Form.Label>Alternativa correta</Form.Label>
              <Form.Select value={correta} onChange={(evento) => setCorreta(evento.target.value)} required>
                <option value="">Selecione a resposta correta</option>
                {[1, 2, 3].map((numero) => (
                  <option key={numero} value={numero}>
                    Alternativa {numero}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          </fieldset>

          {erro && <p className="text-danger mt-3" role="alert">{erro}</p>}
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={fechar} disabled={salvando}>
            Cancelar
          </Button>
          <Button type="submit" disabled={salvando}>
            {salvando ? "Salvando..." : "Salvar"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
