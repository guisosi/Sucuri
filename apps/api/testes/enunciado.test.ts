// Teste do enunciado: roda com "bun test" numa API e num banco temporários
import { afterAll, expect, test } from "bun:test";

// Banco só na memória e porta livre: não mexe no quiz.sqlite nem na API aberta
process.env.BANCO_CAMINHO = ":memory:";
process.env.PORT = "0";
const { servidor } = await import("../src/index");

const api = `http://localhost:${servidor.port}/api`;

// Envia JSON para a API e devolve status + corpo
async function enviar(metodo: string, rota: string, corpo?: unknown) {
  const resposta = await fetch(api + rota, {
    method: metodo,
    headers: { "Content-Type": "application/json" },
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  return { status: resposta.status, dados: await resposta.json() };
}

afterAll(() => servidor.stop());

test("rejeita pergunta com alternativa vazia", async () => {
  const tema = await enviar("POST", "/temas", { nome: "Tema A" });

  const resultado = await enviar("POST", "/perguntas", {
    tema_id: tema.dados.id,
    enunciado: "Pergunta com alternativa vazia",
    alternativa_1: "Certa",
    alternativa_2: "",
    alternativa_3: "Errada",
    correta: 1,
  });

  expect(resultado.status).toBe(400);
  expect(resultado.dados.erro).toBe("O campo alternativa_2 é obrigatório.");
});

test("3 perguntas, 2 certas e 1 errada: resultado 2 de 3", async () => {
  const tema = await enviar("POST", "/temas", { nome: "Tema B" });
  const tema_id = tema.dados.id;

  // Cadastra três perguntas válidas; a correta é sempre a 1
  for (const numero of [1, 2, 3]) {
    const criada = await enviar("POST", "/perguntas", {
      tema_id,
      enunciado: `Pergunta ${numero}`,
      alternativa_1: "Certa",
      alternativa_2: "Errada",
      alternativa_3: "Outra",
      correta: 1,
    });
    expect(criada.status).toBe(201);
  }

  // A tela do quiz não pode receber a alternativa correta
  const quiz = await enviar("GET", `/quiz/${tema_id}`);
  expect(quiz.dados).toHaveLength(3);
  for (const pergunta of quiz.dados) expect(pergunta).not.toHaveProperty("correta");

  // Responde duas certas e uma errada
  const [p1, p2, p3] = quiz.dados;
  const resultado = await enviar("POST", `/quiz/${tema_id}`, {
    respostas: [
      { pergunta_id: p1.id, alternativa: 1 },
      { pergunta_id: p2.id, alternativa: 1 },
      { pergunta_id: p3.id, alternativa: 2 },
    ],
  });

  expect(resultado.status).toBe(200);
  expect(resultado.dados.acertos).toBe(2);
  expect(resultado.dados.total).toBe(3);
});