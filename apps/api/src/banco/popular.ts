// Dados de exemplo; pode rodar várias vezes sem duplicar
import { banco } from "./conexao";

interface TemaExemplo {
  nome: string;
  perguntas: {
    enunciado: string;
    alternativas: [string, string, string];
    correta: 1 | 2 | 3;
  }[];
}

const temas: TemaExemplo[] = [
  {
    nome: "React",
    perguntas: [
      {
        enunciado: "Para que serve o hook useState?",
        alternativas: ["Armazenar e atualizar o estado de um componente", "Criar uma tabela no banco de dados", "Definir uma rota HTTP no servidor"],
        correta: 1,
      },
      {
        enunciado: "Como um componente recebe dados de seu componente pai?",
        alternativas: ["Por meio de seletores CSS", "Por meio de props", "Somente por variáveis globais"],
        correta: 2,
      },
      {
        enunciado: "Qual propriedade ajuda o React a identificar os itens de uma lista renderizada com map?",
        alternativas: ["placeholder", "method", "key"],
        correta: 3,
      },
      {
        enunciado: "Como registrar uma ação para o clique de um botão em JSX?",
        alternativas: ["Passando uma função para onClick", "Definindo o atributo href no botão", "Escrevendo uma regra @click no CSS"],
        correta: 1,
      },
      {
        enunciado: "Qual é a forma adequada de adicionar um item a um array no estado sem modificar o array anterior?",
        alternativas: ["Executar itens.push(novoItem) sem atualizar o estado", "Usar setItens(atual => [...atual, novoItem])", "Alterar diretamente itens.length"],
        correta: 2,
      },
    ],
  },
  {
    nome: "SQLite",
    perguntas: [
      {
        enunciado: "Qual comando SQL consulta registros de uma tabela?",
        alternativas: ["INSERT", "DELETE", "SELECT"],
        correta: 3,
      },
      {
        enunciado: "Qual cláusula SQL filtra os registros de uma consulta?",
        alternativas: ["WHERE", "ORDER BY", "VALUES"],
        correta: 1,
      },
      {
        enunciado: "Para que serve uma chave estrangeira (FOREIGN KEY)?",
        alternativas: ["Definir a cor de uma tabela", "Relacionar registros e garantir a existência do registro referenciado", "Ordenar automaticamente todos os resultados"],
        correta: 2,
      },
      {
        enunciado: "Qual comando altera os valores de registros já existentes?",
        alternativas: ["CREATE TABLE", "SELECT", "UPDATE"],
        correta: 3,
      },
      {
        enunciado: "Por que usar parâmetros em consultas SQL, em vez de concatenar dados do usuário?",
        alternativas: ["Separar os dados do comando SQL e evitar injeção de SQL", "Eliminar a necessidade de validar os dados", "Garantir que toda consulta retorne um único registro"],
        correta: 1,
      },
    ],
  },
  {
    nome: "JavaScript",
    perguntas: [
      {
        enunciado: "Qual operador compara valores sem fazer conversão automática de tipo?",
        alternativas: ["=", "===", "=="],
        correta: 2,
      },
      {
        enunciado: "O que o método map de um array retorna?",
        alternativas: ["Sempre um número", "O mesmo array, obrigatoriamente modificado", "Um novo array com os resultados da função aplicada a cada item"],
        correta: 3,
      },
      {
        enunciado: "O que await faz quando usado com uma Promise dentro de uma função async?",
        alternativas: ["Suspende a execução daquela função até a Promise ser resolvida ou rejeitada", "Bloqueia obrigatoriamente toda a interface do navegador", "Transforma a Promise em uma string JSON"],
        correta: 1,
      },
      {
        enunciado: "Para que serve o método filter de um array?",
        alternativas: ["Ordenar os itens alfabeticamente", "Criar um novo array com os itens que atendem a uma condição", "Alterar todos os itens para o mesmo valor"],
        correta: 2,
      },
      {
        enunciado: "Qual método converte uma string JSON válida em um valor JavaScript?",
        alternativas: ["JSON.stringify", "Array.join", "JSON.parse"],
        correta: 3,
      },
    ],
  },
  {
    nome: "HTML e CSS",
    perguntas: [
      {
        enunciado: "Qual elemento HTML representa um link para outra página?",
        alternativas: ["<a>", "<p>", "<div>"],
        correta: 1,
      },
      {
        enunciado: "Como associar uma label a um campo em HTML?",
        alternativas: ["Usando o mesmo texto no placeholder", "Usando for na label com o mesmo valor do id do campo", "Colocando ambos na mesma classe CSS"],
        correta: 2,
      },
      {
        enunciado: "Qual declaração CSS ativa o layout Flexbox em um elemento?",
        alternativas: ["position: absolute", "text-align: center", "display: flex"],
        correta: 3,
      },
      {
        enunciado: "Qual seletor CSS seleciona elementos com a classe destaque?",
        alternativas: [".destaque", "#destaque", "destaque"],
        correta: 1,
      },
      {
        enunciado: "Para que serve uma media query no CSS?",
        alternativas: ["Consultar registros do banco de dados", "Aplicar estilos conforme condições como a largura da tela", "Enviar um formulário ao servidor"],
        correta: 2,
      },
    ],
  },
];

// "?" é o parâmetro: o valor nunca é colado direto no SQL
const inserirTema = banco.query("INSERT OR IGNORE INTO temas (nome) VALUES (?);");
const buscarTema = banco.query<{ id: number }, [string]>("SELECT id FROM temas WHERE nome = ?;");
const buscarPergunta = banco.query("SELECT id FROM perguntas WHERE tema_id = ? AND enunciado = ? COLLATE NOCASE LIMIT 1;");
const inserirPergunta = banco.query(`
  INSERT INTO perguntas (tema_id, enunciado, alternativa_1, alternativa_2, alternativa_3, correta)
  VALUES (?, ?, ?, ?, ?, ?);
`);

const popular = banco.transaction(() => {
  let temasCriados = 0;
  let perguntasCriadas = 0;

  for (const tema of temas) {
    temasCriados += inserirTema.run(tema.nome).changes;
    const registro = buscarTema.get(tema.nome);
    if (!registro) throw new Error(`Não foi possível localizar o tema ${tema.nome}.`);

    for (const pergunta of tema.perguntas) {
      // Preserva perguntas existentes, inclusive as que foram editadas nas alternativas.
      if (buscarPergunta.get(registro.id, pergunta.enunciado)) continue;
      inserirPergunta.run(registro.id, pergunta.enunciado, ...pergunta.alternativas, pergunta.correta);
      perguntasCriadas++;
    }
  }

  return { temasCriados, perguntasCriadas };
});

const { temasCriados, perguntasCriadas } = popular();
console.log(`Seed concluída: ${temasCriados} tema(s) e ${perguntasCriadas} pergunta(s) adicionados.`);
console.log(`Exemplos disponíveis: ${temas.length} temas com ${temas.reduce((total, tema) => total + tema.perguntas.length, 0)} perguntas.`);
