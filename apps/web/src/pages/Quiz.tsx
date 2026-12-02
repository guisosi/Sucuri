// Tela do quiz: mostra as perguntas sem a resposta, envia as escolhas e mostra o resultado
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { Button, Form } from "react-bootstrap";
import type { PerguntaQuiz, ResultadoQuiz, Tema } from "@quiz/tipos";
import { api } from "../services/api";
import { mensagemErro } from "../services/mensagemErro";

// O "key" recria a tela do zero quando o endereço muda para outro tema
export default function Quiz() {
  const { temaId } = useParams();
  return <QuizDoTema key={temaId} temaId={temaId ?? ""} />;
}

function QuizDoTema({ temaId }: { temaId: string }) {
  const [perguntas, setPerguntas] = useState<PerguntaQuiz[]>([]);
  const [nome, setNome] = useState("");
  // Escolhas do aluno: { id da pergunta: alternativa }
  const [respostas, setRespostas] = useState<Record<number, number>>({});
  // Só existe depois do envio; é aqui que a resposta certa aparece
  const [resultado, setResultado] = useState<ResultadoQuiz | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [erroEnvio, setErroEnvio] = useState("");
  // Mudar a tentativa faz o useEffect buscar de novo
  const [tentativa, setTentativa] = useState(0);

  // Busca as perguntas do tema (sem gabarito) e o nome do tema
  useEffect(() => {
    const controle = new AbortController();

    async function carregar() {
      try {
        // Só aceita número inteiro positivo no endereço
        if (!/^[1-9]\d*$/.test(temaId)) throw new Error("ID inválido");
        const [lista, temas] = await Promise.all([
          api.get<PerguntaQuiz[]>(`/quiz/${temaId}`, { signal: controle.signal }),
          api.get<Tema[]>("/temas", { signal: controle.signal }),
        ]);
        if (controle.signal.aborted) return;
        setPerguntas(lista.data);
        setNome(temas.data.find((tema) => tema.id === Number(temaId))?.nome ?? "Quiz");
      } catch (problema) {
        if (!controle.signal.aborted) {
          setErro(mensagemErro(problema, "Não foi possível carregar o quiz. Confira o endereço ou tente novamente."));
        }
      } finally {
        if (!controle.signal.aborted) setCarregando(false);
      }
    }

    carregar();
    return () => controle.abort();
  }, [temaId, tentativa]);

  function tentarCarregarDeNovo() {
    setErro("");
    setCarregando(true);
    setTentativa((atual) => atual + 1);
  }

  function escolher(perguntaId: number, alternativa: number) {
    setRespostas((atual) => ({ ...atual, [perguntaId]: alternativa }));
  }

  // Limpa tudo para responder de novo
  function recomecar() {
    setRespostas({});
    setResultado(null);
    setErroEnvio("");
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (enviando || resultado || perguntas.length === 0) return;
    if (perguntas.some((pergunta) => respostas[pergunta.id] === undefined)) {
      setErroEnvio("Responda todas as perguntas antes de finalizar.");
      return;
    }

    setErroEnvio("");
    setEnviando(true);
    try {
      // Quem corrige é a API: a tela só manda as escolhas
      const { data } = await api.post<ResultadoQuiz>(`/quiz/${temaId}`, {
        respostas: perguntas.map((pergunta) => ({ pergunta_id: pergunta.id, alternativa: respostas[pergunta.id] })),
      });
      setResultado(data);
    } catch (problema) {
      setErroEnvio(mensagemErro(problema, "Não foi possível enviar as respostas. Tente novamente."));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section>
      <Link className="text-primary text-decoration-underline" to="/">
        Voltar aos quizzes
      </Link>
      <h1 className="mt-3">{nome || "Quiz"}</h1>

      {carregando ? (
        <p role="status">Carregando quiz...</p>
      ) : erro ? (
        <div>
          <p role="alert" className="text-danger">{erro}</p>
          <Button variant="outline-primary" onClick={tentarCarregarDeNovo}>
            Tentar novamente
          </Button>
        </div>
      ) : perguntas.length === 0 ? (
        <p>Este tema ainda não possui perguntas.</p>
      ) : (
        <>
          {resultado && (
            <div className="alert alert-info" role="status">
              <h2>Resultado</h2>
              Você acertou {resultado.acertos} de {resultado.total} pergunta(s).
            </div>
          )}

          <Form onSubmit={enviar}>
            {!resultado && (
              <p role="status">
                {Object.keys(respostas).length} de {perguntas.length} pergunta(s) respondida(s).
              </p>
            )}

            {perguntas.map((pergunta, indice) => {
              // Correção desta pergunta (só existe depois do envio)
              const detalhe = resultado?.detalhes.find((item) => item.pergunta_id === pergunta.id);
              const alternativas = [pergunta.alternativa_1, pergunta.alternativa_2, pergunta.alternativa_3];

              return (
                <fieldset key={pergunta.id} className="app-quiz-pergunta" disabled={enviando || !!resultado}>
                  <legend className="fs-5 app-texto-longo">
                    {indice + 1}. {pergunta.enunciado}
                  </legend>

                  {alternativas.map((texto, posicao) => (
                    <Form.Check
                      key={posicao}
                      id={`quiz-${pergunta.id}-${posicao + 1}`}
                      type="radio"
                      name={`pergunta-${pergunta.id}`}
                      label={texto}
                      value={posicao + 1}
                      checked={respostas[pergunta.id] === posicao + 1}
                      onChange={() => escolher(pergunta.id, posicao + 1)}
                      required
                      className="mb-2 app-texto-longo"
                    />
                  ))}

                  {detalhe && (
                    <p className="mt-3 mb-0">
                      {detalhe.acertou
                        ? "Resposta correta."
                        : `Resposta incorreta. Alternativa correta: ${detalhe.correta} — ${alternativas[detalhe.correta - 1]}`}
                    </p>
                  )}
                </fieldset>
              );
            })}

            {erroEnvio && <p className="text-danger" role="alert">{erroEnvio}</p>}

            {resultado ? (
              <Button type="button" onClick={recomecar}>
                Tentar novamente
              </Button>
            ) : (
              <Button type="submit" disabled={enviando}>
                {enviando ? "Enviando..." : "Finalizar quiz"}
              </Button>
            )}
          </Form>
        </>
      )}
    </section>
  );
}
