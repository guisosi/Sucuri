# Sucuri: quiz de revisão de programação web

Aplicação para cadastrar temas e perguntas de múltipla escolha, responder a quizzes e conferir o total de acertos. Quem corrige as respostas é a API, não a tela.

**Stack:** TypeScript · Bun · SQLite (SQL puro) · React + Vite · React Router · Axios · Bootstrap

## O que dá para fazer

- Cadastrar e listar temas. Temas sem perguntas podem ser excluídos.
- Cadastrar, editar, excluir e filtrar perguntas por tema.
- Escolher um quiz na página inicial e responder às perguntas.
- Conferir os acertos e as respostas certas depois de finalizar o quiz.
- Tentar o mesmo quiz novamente.

## Como rodar

Precisa ter o [Bun](https://bun.sh) e o Git instalados.

```bash
git clone https://github.com/joaodev-19/quiz-sucuri.git
cd quiz-sucuri
bun install
bun run banco:popular
bun run dev
```

O banco é criado sozinho. O comando `banco:popular` coloca 5 perguntas de exemplo em cada tema: React, SQLite, JavaScript e HTML e CSS (20 perguntas no total). Pode ser executado novamente sem duplicar os exemplos que ainda existem com o mesmo enunciado e tema.

O comando `dev` sobe os dois servidores. Abra o endereço do front-end no navegador:

| Serviço | Endereço padrão |
|---|---|
| Site | http://localhost:5173 |
| API | http://localhost:3333 |
| Teste da API | http://localhost:3333/api/saude |

Se quiser rodar cada parte separadamente, use `bun run dev:api` e `bun run dev:web` em terminais diferentes.

## Testes e build

Na raiz do projeto:

```bash
bun run test
bun run --filter web lint
bun run --filter web build
```

O primeiro comando roda os testes da API. O segundo verifica o código do front-end e o terceiro confere os tipos e gera os arquivos do site em `apps/web/dist/`.

## Documentação

O guia completo (pastas, telas, banco, rotas e regras) está em [docs/DOCUMENTACAO.md](docs/DOCUMENTACAO.md).
