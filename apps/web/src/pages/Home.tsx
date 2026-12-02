// Página inicial: mostra os temas que já têm perguntas para jogar
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { PerguntaQuiz, Tema } from "@quiz/tipos";
import { api } from "../services/api";
import { mensagemErro } from "../services/mensagemErro";

// Tema com a quantidade de perguntas
type QuizDisponivel = Tema & { quantidade: number };

export default function Home() {
  const [quizzes, setQuizzes] = useState<QuizDisponivel[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  // Busca os temas e conta as perguntas de cada um quando a tela abre
  useEffect(() => {
    async function carregar() {
      try {
        const { data: temas } = await api.get<Tema[]>("/temas");
        // Usa a rota do quiz (sem gabarito) só para contar as perguntas
        const lista = await Promise.all(
          temas.map(async (tema) => {
            const { data } = await api.get<PerguntaQuiz[]>(`/quiz/${tema.id}`);
            return { ...tema, quantidade: data.length };
          }),
        );
        setQuizzes(lista.filter((quiz) => quiz.quantidade > 0));
      } catch (problema) {
        setErro(mensagemErro(problema, "Não foi possível carregar os quizzes."));
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, []);

  return (
    <section>
      <h1>Bem-vindo ao Sucuri</h1>
      <p>Teste seus conhecimentos de programação web.</p>
      <h2 className="mt-4 mb-3">Quizzes disponíveis</h2>

      {carregando ? (
        <p role="status">Carregando quizzes...</p>
      ) : erro ? (
        <p className="text-danger" role="alert">{erro}</p>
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
