import { expect, test } from "bun:test";
import { Database } from "bun:sqlite";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

test("seed cria quatro quizzes e preserva dados ao executar novamente", () => {
  const diretorio = mkdtempSync(join(tmpdir(), "sucuri-seed-"));
  const caminho = join(diretorio, "quiz.sqlite");
  let banco: Database | undefined;

  function popular() {
    const resultado = Bun.spawnSync([process.execPath, join(import.meta.dir, "../src/banco/popular.ts")], {
      env: { ...process.env, BANCO_CAMINHO: caminho },
    });
    expect(resultado.stderr.toString()).toBe("");
    expect(resultado.exitCode).toBe(0);
  }

  try {
    popular();
    banco = new Database(caminho);
    const totais = banco.query(`
      SELECT temas.nome, COUNT(perguntas.id) AS total
      FROM temas LEFT JOIN perguntas ON perguntas.tema_id = temas.id
      GROUP BY temas.id ORDER BY temas.nome
    `).all();
    expect(totais).toEqual([
      { nome: "HTML e CSS", total: 5 },
      { nome: "JavaScript", total: 5 },
      { nome: "React", total: 5 },
      { nome: "SQLite", total: 5 },
    ]);

    const perguntas = banco.query<{
      alternativa_1: string; alternativa_2: string; alternativa_3: string; correta: number;
    }, []>("SELECT * FROM perguntas").all();
    for (const pergunta of perguntas) {
      expect([1, 2, 3]).toContain(pergunta.correta);
      const alternativas = [pergunta.alternativa_1, pergunta.alternativa_2, pergunta.alternativa_3];
      expect(alternativas.every(texto => texto.trim().length > 0)).toBe(true);
      expect(new Set(alternativas.map(texto => texto.toLowerCase())).size).toBe(3);
    }

    banco.run("UPDATE perguntas SET alternativa_1 = 'Conteúdo editado pelo usuário' WHERE id = 1");
    banco.run(`INSERT INTO perguntas (tema_id, enunciado, alternativa_1, alternativa_2, alternativa_3, correta)
      SELECT id, 'Pergunta manual', 'A', 'B', 'C', 2 FROM temas WHERE nome = 'React'`);
    popular();

    expect(banco.query("SELECT COUNT(*) AS total FROM temas").get()).toEqual({ total: 4 });
    expect(banco.query("SELECT COUNT(*) AS total FROM perguntas").get()).toEqual({ total: 21 });
    expect(banco.query("SELECT alternativa_1 FROM perguntas WHERE id = 1").get()).toEqual({ alternativa_1: "Conteúdo editado pelo usuário" });
    expect(banco.query("SELECT correta FROM perguntas WHERE enunciado = 'Pergunta manual'").get()).toEqual({ correta: 2 });
  } finally {
    banco?.close();
    rmSync(diretorio, { recursive: true, force: true });
  }
});
