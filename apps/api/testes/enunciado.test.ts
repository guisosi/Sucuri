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

test("remove tema sem perguntas e retorna 404 ao remover novamente", async () => {
  const tema = await enviar("POST", "/temas", { nome: "Tema removível" });
  expect(tema.status).toBe(201);

  const removido = await enviar("DELETE", `/temas/${tema.dados.id}`);
  expect(removido.status).toBe(200);

  const lista = await enviar("GET", "/temas");
  expect(lista.dados.some((item: { id: number }) => item.id === tema.dados.id)).toBe(false);

  const inexistente = await enviar("DELETE", `/temas/${tema.dados.id}`);
  expect(inexistente.status).toBe(404);
  expect(inexistente.dados.erro).toBe("Tema não encontrado.");
});

test("preserva tema e pergunta vinculada ao tentar remover o tema", async () => {
  const tema = await enviar("POST", "/temas", { nome: "Tema com pergunta" });
  const pergunta = await enviar("POST", "/perguntas", {
    tema_id: tema.dados.id,
    enunciado: "Qual alternativa está correta?",
    alternativa_1: "Primeira",
    alternativa_2: "Segunda",
    alternativa_3: "Terceira",
    correta: 1,
  });
  expect(pergunta.status).toBe(201);

  const resultado = await enviar("DELETE", `/temas/${tema.dados.id}`);
  expect(resultado.status).toBe(409);
  expect(resultado.dados.erro).toContain("perguntas vinculadas");

  const lista = await enviar("GET", "/temas");
  expect(lista.dados.some((item: { id: number }) => item.id === tema.dados.id)).toBe(true);
  expect((await enviar("GET", `/perguntas/${pergunta.dados.id}`)).status).toBe(200);

  expect((await enviar("DELETE", `/perguntas/${pergunta.dados.id}`)).status).toBe(200);
  expect((await enviar("DELETE", `/temas/${tema.dados.id}`)).status).toBe(200);
});

test("rejeita IDs de tema inválidos", async () => {
  for (const id of ["abc", "0", "-1", "1.5"]) {
    const resultado = await enviar("DELETE", `/temas/${id}`);
    expect(resultado.status).toBe(400);
    expect(resultado.dados.erro).toBe("ID do tema inválido.");
  }
});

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
