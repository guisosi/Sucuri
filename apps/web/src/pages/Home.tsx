// Página inicial: mostra os temas que já têm perguntas para jogar
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "react-bootstrap";
import type { PerguntaQuiz, Tema } from "@quiz/tipos";
import { api } from "../services/api";
import { mensagemErro } from "../services/mensagemErro";

// Tema com a quantidade de perguntas
type QuizDisponivel = Tema & { quantidade: number };

export default function Home() {
  const [quizzes, setQuizzes] = useState<QuizDisponivel[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  // Mudar a tentativa faz o useEffect buscar de novo
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    // Cancela os pedidos se a tela fechar antes da resposta
    const controle = new AbortController();

    async function carregar() {
      try {
        const { data: temas } = await api.get<Tema[]>("/temas", { signal: controle.signal });
        // Conta as perguntas de cada tema
        const lista = await Promise.all(
          temas.map(async (tema) => {
            const { data } = await api.get<PerguntaQuiz[]>(`/quiz/${tema.id}`, { signal: controle.signal });
            return { ...tema, quantidade: data.length };
          }),
        );
        if (!controle.signal.aborted) setQuizzes(lista.filter((quiz) => quiz.quantidade > 0));
      } catch (problema) {
        if (!controle.signal.aborted) setErro(mensagemErro(problema, "Não foi possível carregar os quizzes."));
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

  return (
    <section>
      <h1>Bem-vindo ao Sucuri</h1>
      <p>Teste seus conhecimentos de programação web.</p>
      <h2 className="mt-4 mb-3">Quizzes disponíveis</h2>

      {carregando ? (
        <p role="status">Carregando quizzes...</p>
      ) : erro ? (
        <div>
          <p className="text-danger" role="alert">{erro}</p>
          <Button variant="outline-primary" onClick={tentarNovamente}>
            Tentar novamente
          </Button>
        </div>
      ) : quizzes.length === 0 ? (
        <p>Nenhum quiz disponível. Cadastre temas e perguntas para começar.</p>
      ) : (
        <div className="app-lista-rolavel" role="region" aria-label="Quizzes disponíveis" tabIndex={0}>
          {quizzes.map((quiz) => (
            <article key={quiz.id} className="d-flex align-items-center justify-content-between flex-wrap gap-3">
              <div>
                <h3 className="h5">{quiz.nome}</h3>
                <p className="mb-0">{quiz.quantidade} pergunta(s)</p>
              </div>
              <Link className="btn btn-primary" to={`/quiz/${quiz.id}`} aria-label={`Iniciar quiz de ${quiz.nome}`}>
                Iniciar quiz
              </Link>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
