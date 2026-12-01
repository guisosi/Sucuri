// Rotas do quiz: aqui a alternativa correta só sai depois do envio
import type { BunRequest } from "bun";
import { banco } from "../banco/conexao";
import { erro } from "./ajudantes";

// GET /api/quiz/:tema_id  → perguntas do tema SEM a coluna "correta"
export function perguntas(req: BunRequest<"/api/quiz/:tema_id">) {
  const tema = banco.query("SELECT * FROM temas WHERE id = ?").get(req.params.tema_id);
  if (!tema) return erro("Tema não encontrado.", 404);

  const lista = banco
    .query(
      `SELECT id, tema_id, enunciado, alternativa_1, alternativa_2, alternativa_3
       FROM perguntas WHERE tema_id = ? ORDER BY id`,
    )
    .all(req.params.tema_id);

  return Response.json(lista);
}

// POST /api/quiz/:tema_id  → corrige as respostas e conta os acertos
// Corpo: { "respostas": [ { "pergunta_id": 1, "alternativa": 2 }, ... ] }
export async function corrigir(req: BunRequest<"/api/quiz/:tema_id">) {
  const dados = await req.json();
  if (!Array.isArray(dados?.respostas)) return erro("Envie a lista de respostas.");

  // O gabarito vem do banco, nunca da tela
  const gabarito = banco
    .query("SELECT id, correta FROM perguntas WHERE tema_id = ? ORDER BY id")
    .all(req.params.tema_id) as { id: number; correta: number }[];

  if (gabarito.length === 0) return erro("Tema sem perguntas.", 404);

  // Confere pergunta por pergunta do tema; sem resposta conta como erro
  const detalhes = gabarito.map((pergunta) => {
    const resposta = dados.respostas.find((r: any) => Number(r?.pergunta_id) === pergunta.id);
    const escolhida = resposta ? Number(resposta.alternativa) : null;

    return {
      pergunta_id: pergunta.id,
      escolhida,
      correta: pergunta.correta,
      acertou: escolhida === pergunta.correta,
    };
  });

  const acertos = detalhes.filter((d) => d.acertou).length;

  return Response.json({ acertos, total: gabarito.length, detalhes });
}