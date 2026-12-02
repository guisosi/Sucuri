# Documentação do projeto

---

## 1. O que é o projeto

Um **quiz de revisão de programação web**. Dá para cadastrar temas e perguntas (React, SQLite...) e responder a um quiz. No final aparece o total de acertos e a resposta certa de cada pergunta que o aluno errou.

**Regras do enunciado:**

- Toda pergunta tem **três alternativas preenchidas** e **uma única correta**.
- Quem confere as respostas e conta os acertos é a **API**, não a tela.
- A tela do quiz só recebe a resposta certa **depois** que o aluno envia as respostas.

**Outras regras do projeto:**

- As três alternativas de uma pergunta precisam ser diferentes.
- Toda pergunta pertence a um tema que existe.
- Não dá para excluir um tema enquanto ele tiver perguntas vinculadas.
- A tela pede que o aluno responda todas as perguntas antes de finalizar o quiz.

---

## 2. Como as partes conversam

```
Telas (React)  →  API (Bun)  →  Banco (SQLite)
  apps/web         apps/api       quiz.sqlite
```

- **Telas (front-end):** o que o usuário vê e clica.
- **API (back-end):** recebe os pedidos das telas, aplica as regras e fala com o banco.
- **Banco:** guarda os temas e as perguntas.

Front e back são **separados**: cada um tem a sua pasta e o seu servidor. Eles conversam por HTTP, trocando dados em JSON.

Por exemplo, quando o usuário abre a tela de temas, o React pede a lista à API. A API busca os temas no banco e devolve os dados. O React guarda esses dados no estado da tela e monta a lista.

Durante o desenvolvimento, o site roda na porta `5173` e a API na `3333` (por padrão). O Vite encaminha os pedidos que começam com `/api` para o servidor da API. Esse encaminhamento é configurado em `apps/web/vite.config.ts`.

---

## 3. Tecnologias

| Tecnologia | Para que serve |
|---|---|
| **TypeScript** | A linguagem do projeto inteiro (JavaScript com tipos). |
| **Bun** | Roda a API, instala pacotes e executa os scripts. Já traz o SQLite embutido. |
| **SQLite** | Banco de dados num arquivo só (`apps/api/quiz.sqlite`). |
| **SQL puro** | Os comandos do banco são escritos à mão, sem ORM. |
| **React** | Monta as telas a partir de componentes. |
| **Vite** | Roda o site durante o desenvolvimento e gera os arquivos para publicação. |
| **React Router** | Troca a tela de acordo com o endereço do navegador, sem recarregar a página inteira. |
| **Axios** | Envia os pedidos HTTP das telas para a API. |
| **Bootstrap + React Bootstrap** | Estilos e componentes prontos, como botões, formulários e modais. |
| **Bun Workspaces** | Permite instalar as dependências das partes do projeto a partir da raiz. |
| **ESLint** | Verifica problemas no código do front-end. |
| **Git + GitHub** | Histórico do código. |

---

## 4. Pastas

```
apps/
  api/                    ← back-end
    src/
      index.ts            ← mapa de rotas: liga cada endereço a uma função
      banco/
        conexao.ts        ← abre o banco e cria as tabelas
        criar-tabelas.ts  ← o SQL das tabelas e das regras
        popular.ts        ← coloca temas e perguntas de exemplo
      rotas/
        ajudantes.ts      ← funções usadas por todas as rotas
        temas.ts          ← rotas de temas
        perguntas.ts      ← rotas de cadastro de perguntas
        quiz.ts           ← rotas do quiz: perguntas sem a resposta e correção
    testes/
      enunciado.test.ts   ← testes das regras do projeto
      popular.test.ts     ← testa os dados de exemplo
  web/                    ← front-end
    index.html            ← HTML que carrega o React
    vite.config.ts        ← configuração do Vite e encaminhamento para a API
    src/
      main.tsx            ← inicia o React
      App.tsx             ← menu e mapa das rotas do site
      index.css           ← estilos das telas
      pages/
        Home.tsx          ← lista os quizzes disponíveis
        Temas.tsx         ← lista, cadastra e exclui temas
        Perguntas.tsx     ← lista, filtra, cadastra, edita e exclui perguntas
        Quiz.tsx          ← mostra as perguntas, envia respostas e exibe o resultado
      components/
        Navbar.tsx        ← menu de navegação
        BotaoRemover.tsx  ← botão de exclusão usado em mais de uma tela
        TemaModal.tsx     ← janela de cadastro de tema
        PerguntaModal.tsx ← janela de cadastro e edição de pergunta
      services/
        api.ts            ← configura o Axios para falar com a API
        mensagemErro.ts   ← aproveita as mensagens de erro da API
packages/
  tipos/
    index.ts              ← formato dos dados, usado pela API e pelas telas
docs/
  DOCUMENTACAO.md         ← este arquivo
package.json              ← workspaces e comandos do projeto
bun.lock                  ← versões das dependências instaladas
```

As partes ficam no mesmo repositório (um **monorepo**). O `package.json` da raiz indica onde ficam os workspaces (`apps/*` e `packages/*`). Assim, um `bun install` na raiz instala as dependências do projeto inteiro.

O pacote `@quiz/tipos` fica em `packages/tipos/`. Ele define o formato dos dados para que a API e as telas falem a mesma língua. Por exemplo, a tela de temas importa o tipo `Tema` em vez de criar outro igual.

---

## 5. Banco de dados

### Tabela `temas`

| Coluna | Regra |
|---|---|
| `id` | Número criado sozinho. |
| `nome` | Obrigatório, não pode ser só espaços e não pode repetir. "React" e "react" contam como o mesmo (`COLLATE NOCASE`). |

### Tabela `perguntas`

| Coluna | Regra |
|---|---|
| `id` | Número criado sozinho. |
| `tema_id` | Precisa ser um tema que existe (`REFERENCES temas`). |
| `enunciado` | Obrigatório, não pode ser só espaços. |
| `alternativa_1`, `_2`, `_3` | Obrigatórias, não podem ser só espaços. |
| `correta` | A API aceita 1, 2 ou 3. O banco também confere o intervalo de 1 a 3 (`CHECK`). |

O banco tem um índice em `tema_id` para ajudar nas buscas por tema. A chave estrangeira impede que uma pergunta fique ligada a um tema que não existe.

**O banco é criado sozinho** quando a API sobe. Para zerar, pare a API, apague o `apps/api/quiz.sqlite` e suba a API de novo. Isso apaga os cadastros locais. Se quiser voltar aos exemplos, rode `bun run banco:popular`.

---

## 6. Rotas da API

Endereço base: `http://localhost:3333/api`

| Método | Rota | O que faz |
|---|---|---|
| GET | `/saude` | Confere se a API está no ar. |
| GET | `/temas` | Lista os temas. |
| POST | `/temas` | Cadastra um tema. |
| DELETE | `/temas/:id` | Exclui um tema sem perguntas vinculadas. |
| GET | `/perguntas` | Lista as perguntas. Com `?tema_id=1`, filtra por tema. |
| GET | `/perguntas/:id` | Busca uma pergunta pelo id. |
| POST | `/perguntas` | Cadastra uma pergunta. |
| PUT | `/perguntas/:id` | Edita uma pergunta. |
| DELETE | `/perguntas/:id` | Exclui uma pergunta. |
| GET | `/quiz/:tema_id` | Perguntas do tema para o quiz, **sem** a alternativa correta. |
| POST | `/quiz/:tema_id` | Corrige as respostas e devolve os acertos. |

As rotas de `/perguntas` são do **cadastro** e mostram a alternativa correta. As de `/quiz` escondem a resposta até o envio.

**Erros** devolvidos pela API têm este formato: `{ "erro": "mensagem" }`

| Status | Quando |
|---|---|
| 200 | Deu certo. |
| 201 | Cadastrou. |
| 400 | Dado inválido (campo vazio, correta fora de 1 a 3, tema repetido...). |
| 404 | Não encontrado (ou quiz de um tema sem perguntas na hora de corrigir). |
| 409 | Tentou excluir um tema que ainda tem perguntas vinculadas. |
| 500 | Erro inesperado no servidor. |

Para remover um tema com perguntas, primeiro é preciso excluir ou mudar de tema as perguntas ligadas a ele. A API não apaga essas perguntas sozinha.

---

## 7. Como o quiz funciona

1. A página inicial pede os temas e as perguntas de cada quiz. Só mostra os temas que têm perguntas.
2. O aluno escolhe um tema. A tela pede `GET /api/quiz/1` (para o tema de id 1) e recebe as perguntas **sem** a coluna `correta`.
3. O aluno marca as alternativas. A tela guarda as escolhas no estado do React e pede que todas as perguntas sejam respondidas antes de finalizar.
4. Ao finalizar, a tela envia as respostas para `POST /api/quiz/1`. Por exemplo, num quiz de três perguntas:

```json
{
  "respostas": [
    { "pergunta_id": 1, "alternativa": 2 },
    { "pergunta_id": 2, "alternativa": 1 },
    { "pergunta_id": 3, "alternativa": 3 }
  ]
}
```

5. A API busca o gabarito **no banco**, nunca na tela, e confere pergunta por pergunta.
6. Devolve o resultado, e só agora a tela do quiz vê as respostas certas:

```json
{
  "acertos": 2,
  "total": 3,
  "detalhes": [
    { "pergunta_id": 1, "escolhida": 2, "correta": 1, "acertou": false },
    { "pergunta_id": 2, "escolhida": 1, "correta": 1, "acertou": true },
    { "pergunta_id": 3, "escolhida": 3, "correta": 3, "acertou": true }
  ]
}
```

7. A tela mostra o total de acertos e indica quais respostas estão certas ou erradas. O aluno pode tentar novamente: a tela limpa as escolhas e o resultado anterior.

Se alguém enviar respostas diretamente à API sem responder tudo, pergunta sem resposta conta como erro (`escolhida: null`). Responder duas vezes a mesma pergunta, ou mandar uma pergunta de outro tema, não aumenta os acertos.

---

## 8. Validação

Uma pergunta só é salva se passar pelas **duas camadas do back-end**:

1. **Na API** (`validar()` em `perguntas.ts`): devolve uma mensagem clara, como "O campo alternativa_2 é obrigatório.".
2. **No banco** (`CHECK`, `NOT NULL` e chave estrangeira em `criar-tabelas.ts`): a última barreira para as regras que estão nas tabelas, caso algo passe por fora da API.

Regras da `validar()`:

- todos os campos preenchidos;
- `correta` é 1, 2 ou 3;
- as três alternativas são diferentes (senão haveria mais de uma resposta certa).

O front-end também faz algumas verificações antes de enviar os dados. O formulário de perguntas, por exemplo, confere os campos obrigatórios e as alternativas repetidas. Os botões de salvar ficam desabilitados enquanto o pedido está sendo enviado.

**Por que validar na API se a tela já confere os campos?** Porque dá para mandar dados direto para a API, sem a tela (por `curl`, Postman ou F12 no navegador). A tela ajuda o usuário; quem garante a regra é a API.

---

## 9. Como funcionam as telas

O navegador carrega o `index.html`, que chama o `main.tsx`. O `main.tsx` inicia o React, carrega os estilos e prepara o React Router. O `App.tsx` monta o menu e escolhe a tela de acordo com o endereço.

```
index.html → main.tsx → App.tsx → pages/ → components/
```

### Rotas do site

| Endereço | Arquivo | O que mostra |
|---|---|---|
| `/` | `Home.tsx` | Quizzes disponíveis. |
| `/temas` | `Temas.tsx` | Lista de temas, botão de cadastro e exclusão. |
| `/perguntas` | `Perguntas.tsx` | Lista de perguntas, filtro por tema, cadastro, edição e exclusão. |
| `/quiz/:temaId` | `Quiz.tsx` | Perguntas do tema escolhido e resultado do quiz. |

O `:temaId` é uma parte variável do endereço. Por exemplo, `/quiz/2` abre o quiz do tema de id 2. A tela pega esse valor com `useParams()`.

### Estado e componentes

- **`useState`:** guarda valores que mudam na tela, como a lista de temas, o texto do formulário ou se um modal está aberto. Ao atualizar o estado, o React renderiza a tela de novo.
- **`useEffect`:** usado nas páginas para buscar dados da API quando a tela é aberta. Algumas telas usam `AbortController` para cancelar pedidos quando a tela é fechada ou o efeito é executado novamente.
- **Props:** dados e funções que um componente passa para outro. Por exemplo, a página de temas passa para o modal se ele está aberto e o que fazer quando um tema é cadastrado.

### Como um tema é cadastrado

1. O botão "Novo tema", em `Temas.tsx`, muda o estado que controla a abertura do modal.
2. O `TemaModal.tsx` mostra o formulário e guarda o nome digitado.
3. Ao enviar, o modal chama `api.post('/temas', { nome })`.
4. A API salva o tema e devolve o registro criado.
5. O modal avisa a página pela função `onCriado`. A página acrescenta o tema à lista e o modal é fechado.

O cadastro de perguntas funciona de forma parecida. O mesmo `PerguntaModal.tsx` serve para cadastrar e editar: se recebeu uma pergunta, preenche o formulário com os dados dela e usa `PUT`; se não recebeu, abre vazio e usa `POST`.

### Como a tela chama a API

As telas não importam as funções do back-end. Elas importam o Axios já configurado em `services/api.ts` e fazem pedidos HTTP.

```ts
import { api } from '../services/api'
import type { Tema } from '@quiz/tipos'

const resposta = await api.get<Tema[]>('/temas')
```

A resposta da API fica em `resposta.data`. O `<Tema[]>` indica ao TypeScript o formato esperado dos dados. Esse exemplo deve ser usado dentro de uma função `async` ou em outro lugar que aceite `await`.

---

## 10. Onde mexer se o professor pedir

| Pedido | Onde |
|---|---|
| Mudar uma mensagem de erro da API | `validar()` em `perguntas.ts`, `temas.ts` ou `ajudantes.ts`, dependendo do erro |
| Criar uma regra nova para a pergunta | um `if` a mais em `validar()` |
| Tornar um campo obrigatório | a lista `CAMPOS_OBRIGATORIOS` em `perguntas.ts` e o formulário da tela |
| Criar uma rota nova da API | uma função no arquivo da rota + uma linha em `apps/api/src/index.ts` |
| Mudar uma regra do banco | `criar-tabelas.ts` (para recriar o banco local, apagar o `quiz.sqlite` elimina os dados existentes) |
| Mudar os temas e perguntas de exemplo | a lista em `popular.ts` |
| Mudar a regra de exclusão de tema | `excluir()` em `apps/api/src/rotas/temas.ts` |
| Mudar como o quiz corrige | `corrigir()` em `apps/api/src/rotas/quiz.ts` |
| Mudar como o resultado aparece na tela | `apps/web/src/pages/Quiz.tsx` |
| Mudar o formulário de cadastro de tema | `TemaModal.tsx` |
| Mudar o formulário de cadastro ou edição de pergunta | `PerguntaModal.tsx` |
| Mudar o filtro de perguntas | `Perguntas.tsx` |
| Criar uma tela nova | um componente em `pages/` + uma rota em `App.tsx` |
| Mudar o menu | `Navbar.tsx` |
| Mudar cores, tamanhos e espaçamentos | `apps/web/src/index.css` e as classes usadas nas telas |
| Mudar o endereço da API | `services/api.ts`, variável `VITE_API_URL` ou proxy em `vite.config.ts` |
| Mudar a porta da API | variável `PORT` (padrão 3333); ajustar o proxy do Vite também |
| Mudar o formato dos dados compartilhados | `packages/tipos/index.ts` |

---

## 11. Segurança

- **SQL sempre com `?` nos dados enviados pelo usuário:** o valor não é colado no meio do SQL. Isso evita *SQL injection* nessas consultas.
- **Nada de segredo no código:** configurações locais podem ficar em arquivos `.env`, ignorados pelo Git. Variáveis `VITE_` ficam disponíveis no navegador e não devem conter segredos.
- **Erros não expõem detalhes internos:** nos erros inesperados da API, o usuário recebe uma mensagem simples, e o detalhe fica no terminal.
- **O gabarito não vem na rota de carregamento do quiz:** a tela só recebe a resposta certa ao finalizar.

O projeto não tem login nem separação de permissões. As rotas de cadastro mostram o gabarito e podem ser acessadas sem autenticação. A ideia aqui é revisar programação web, não impedir que alguém consulte as respostas em outra tela ou direto pela API.

---

## 12. Como rodar

**Precisa ter:** Bun e Git.

```bash
git clone https://github.com/joaodev-19/quiz-sucuri.git
cd quiz-sucuri
bun install
bun run banco:popular
bun run dev
```

O comando `banco:popular` coloca quatro temas com cinco perguntas de exemplo cada (20 perguntas no total). Se rodar de novo, as perguntas que já existem com o mesmo tema e enunciado são preservadas. Se excluir ou mudar o enunciado de um exemplo, ele pode ser cadastrado novamente na próxima execução.

O comando `dev` sobe os dois servidores de desenvolvimento:

- Site: `http://localhost:5173` (porta padrão).
- API: `http://localhost:3333`.
- Teste da API: `http://localhost:3333/api/saude`.

Também dá para rodar a API e o site separadamente, um em cada terminal:

```bash
bun run dev:api
```

```bash
bun run dev:web
```

### Testes automáticos

Para rodar os testes da API:

```bash
bun run test
```

Os testes conferem a exclusão de temas, a proteção de temas com perguntas, os ids inválidos, a validação de alternativa vazia, a correção do quiz (duas certas e uma errada dão "2 de 3") e a criação dos dados de exemplo sem perder os cadastros existentes.

Os testes usam bancos temporários (um na memória e outro num arquivo temporário), então não mexem no `quiz.sqlite` do projeto.

### Verificar e gerar o front-end

```bash
bun run --filter web lint
bun run --filter web build
```

O primeiro comando verifica o código com o ESLint. O segundo verifica os tipos do TypeScript e gera os arquivos do site em `apps/web/dist/`.

O build não sobe a API nem testa as interações das telas. Para conferir cadastro, edição, exclusão e quiz, rode a aplicação e use o navegador.

O encaminhamento de `/api` configurado no Vite é usado durante o desenvolvimento. Se o site for publicado, o servidor de publicação também precisa encaminhar `/api` para a API ou usar um endereço de API acessível ao navegador com CORS configurado. As rotas do site precisam voltar ao `index.html` quando forem abertas diretamente.
