// Tela de perguntas: lista, filtra por tema, cadastra, edita e remove
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button, Form } from "react-bootstrap";
import type { PerguntaListada, Tema } from "@quiz/tipos";
import BotaoRemover from "../components/BotaoRemover";
import PerguntaModal from "../components/PerguntaModal";
import { api } from "../services/api";
import { mensagemErro } from "../services/mensagemErro";

export default function Perguntas() {
  const [perguntas, setPerguntas] = useState<PerguntaListada[]>([]);
  const [temas, setTemas] = useState<Tema[]>([]);
  const [temaFiltro, setTemaFiltro] = useState(""); // "" = todos os temas
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [erroRemocao, setErroRemocao] = useState("");
  const [removendoId, setRemovendoId] = useState<number | null>(null);
  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState<PerguntaListada | null>(null); // null = pergunta nova
  // Mudar a tentativa faz o useEffect buscar de novo
  const [tentativa, setTentativa] = useState(0);

  // Busca perguntas e temas ao mesmo tempo quando a tela abre
  useEffect(() => {
    const controle = new AbortController();

    async function carregar() {
      try {
        const [listaPerguntas, listaTemas] = await Promise.all([
          api.get<PerguntaListada[]>("/perguntas", { signal: controle.signal }),
          api.get<Tema[]>("/temas", { signal: controle.signal }),
        ]);
        if (controle.signal.aborted) return;
        setPerguntas(listaPerguntas.data);
        setTemas(listaTemas.data);
      } catch (problema) {
        if (!controle.signal.aborted) setErro(mensagemErro(problema, "Não foi possível carregar as perguntas."));
      } finally {
        if (!controle.signal.aborted) setCarregando(false);
      }
    }

    carregar();
    return () => controle.abort();
  }, [tentativa]);

  function tentarNovamente() {
    setErro("");
    setCarregando(true);
    setTentativa((atual) => atual + 1);
  }

  function abrirNova() {
    setEditando(null);
    setModalAberto(true);
  }

  function abrirEdicao(pergunta: PerguntaListada) {
    setEditando(pergunta);
    setModalAberto(true);
  }

  async function remover(pergunta: PerguntaListada) {
    if (removendoId !== null) return;
    if (!window.confirm(`Remover a pergunta "${pergunta.enunciado}"? Esta ação não pode ser desfeita.`)) return;

    setErroRemocao("");
    setRemovendoId(pergunta.id);
    try {
      await api.delete(`/perguntas/${pergunta.id}`);
      setPerguntas((atual) => atual.filter((item) => item.id !== pergunta.id));
    } catch (problema) {
      setErroRemocao(mensagemErro(problema, "Não foi possível remover a pergunta. Tente novamente."));
    } finally {
      setRemovendoId(null);
    }
  }

  // Na edição troca a pergunta na lista; no cadastro coloca no fim
  function salvar(pergunta: PerguntaListada) {
    setPerguntas((atual) =>
      editando ? atual.map((item) => (item.id === pergunta.id ? pergunta : item)) : [...atual, pergunta],
    );
    setModalAberto(false);
  }

  // O filtro é feito aqui na tela, sobre a lista já carregada
  const visiveis = perguntas.filter((pergunta) => !temaFiltro || pergunta.tema_id === Number(temaFiltro));

  return (
    <section>
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-3">
        <h1 className="mb-0">Perguntas</h1>
        <Button
          className="ms-auto"
          disabled={carregando || !!erro || temas.length === 0 || removendoId !== null}
          onClick={abrirNova}
        >
          Nova pergunta
        </Button>
      </div>

      {carregando ? (
        <p role="status">Carregando perguntas...</p>
      ) : erro ? (
        <div>
          <p role="alert" className="text-danger">{erro}</p>
          <Button variant="outline-primary" onClick={tentarNovamente}>
            Tentar novamente
          </Button>
        </div>
      ) : (
        <>
          {temas.length === 0 && (
            <p>
              Cadastre um{" "}
              <Link className="text-primary text-decoration-underline" to="/temas">
                tema
              </Link>{" "}
              antes de adicionar perguntas.
            </p>
          )}

          <Form.Group controlId="filtro-tema" className="mb-3">
            <Form.Label>Filtrar por tema</Form.Label>
            <Form.Select value={temaFiltro} onChange={(evento) => setTemaFiltro(evento.target.value)}>
              <option value="">Todos os temas</option>
              {temas.map((tema) => (
                <option key={tema.id} value={tema.id}>
                  {tema.nome}
                </option>
              ))}
            </Form.Select>
          </Form.Group>

          <p role="status">{visiveis.length} pergunta(s) encontrada(s).</p>
          {erroRemocao && <p className="text-danger" role="alert">{erroRemocao}</p>}

          {visiveis.length === 0 && <p>{temaFiltro ? "Nenhuma pergunta neste tema." : "Nenhuma pergunta cadastrada."}</p>}

          {visiveis.length > 0 && (
            <div className="app-lista-rolavel" role="region" aria-label="Lista de perguntas" tabIndex={0}>
              {visiveis.map((pergunta) => (
                <article key={pergunta.id}>
                  <p className="mb-1">{pergunta.tema_nome}</p>
                  <h2 className="app-texto-longo">{pergunta.enunciado}</h2>

                  {/* No cadastro a correta aparece; no quiz, não */}
                  <ol className="ps-4">
                    {[pergunta.alternativa_1, pergunta.alternativa_2, pergunta.alternativa_3].map((alternativa, indice) => (
                      <li key={indice} className="app-texto-longo">
                        {alternativa}
                        {pergunta.correta === indice + 1 && <strong> — Correta</strong>}
                      </li>
                    ))}
                  </ol>

                  <div className="d-flex flex-wrap gap-2">
                    <Button
                      variant="outline-primary"
                      disabled={removendoId !== null}
                      aria-label={`Editar pergunta ${pergunta.enunciado}`}
                      onClick={() => abrirEdicao(pergunta)}
                    >
                      Editar
                    </Button>
                    <BotaoRemover
                      nomeItem={`pergunta ${pergunta.enunciado}`}
                      onRemover={() => remover(pergunta)}
                      removendo={removendoId === pergunta.id}
                      disabled={removendoId !== null}
                    />
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {modalAberto && (
        <PerguntaModal
          temas={temas}
          pergunta={editando}
          temaInicial={temaFiltro}
          onClose={() => setModalAberto(false)}
          onSalva={salvar}
        />
      )}
    </section>
  );
}
