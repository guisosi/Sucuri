// Rotas de temas
import type { BunRequest } from "bun";
import { banco } from "../banco/conexao";
import { erro, verificarObrigatorios } from "./ajudantes";

// GET /api/temas
export function listar() {
  const temas = banco.query("SELECT * FROM temas ORDER BY nome").all();
  return Response.json(temas);
}

// POST /api/temas
export async function criar(req: BunRequest) {
  const dados = await req.json();

  const problema = verificarObrigatorios(dados, ["nome"]);
  if (problema) return erro(problema);

  // String() garante texto antes do trim (ex.: se vier 123)
  const nome = String(dados.nome).trim();
  const resultado = banco.query("INSERT INTO temas (nome) VALUES (?)").run(nome);

  const temaCriado = banco.query("SELECT * FROM temas WHERE id = ?").get(resultado.lastInsertRowid);
  return Response.json(temaCriado, { status: 201 });
}

// DELETE /api/temas/:id — temas com perguntas devem ser preservados
export function excluir(req: BunRequest<"/api/temas/:id">) {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) return erro("ID do tema inválido.");

  const tema = banco.query("SELECT id FROM temas WHERE id = ?").get(id);
  if (!tema) return erro("Tema não encontrado.", 404);

  const pergunta = banco.query("SELECT id FROM perguntas WHERE tema_id = ? LIMIT 1").get(id);
  if (pergunta) {
    return erro("Não é possível remover um tema com perguntas vinculadas. Remova as perguntas primeiro.", 409);
  }

  banco.query("DELETE FROM temas WHERE id = ?").run(id);
  return Response.json({ mensagem: "Tema removido." });
}
