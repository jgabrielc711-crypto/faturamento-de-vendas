const MESES = [
  "Jan", "Fev", "Mar", "Abr", "Mai", "Jun",
  "Jul", "Ago", "Set", "Out", "Nov", "Dez"
];

const DIAS_SEMANA = [
  "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"
];

const HORAS = [
  8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21
];

const CORES = [
  "#2563eb", "#f97316", "#14b8a6",
  "#7c3aed", "#ec4899", "#64748b"
];

// Formatação de moeda
function moeda(valor) {
  return (Number(valor) || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

// Criar elementos HTML
function criar(tag, classe, texto) {
  const elemento = document.createElement(tag);

  if (classe) elemento.className = classe;
  if (texto !== undefined) elemento.textContent = texto;

  return elemento;
}

// Converter objetos em listas
function objetoParaLista(objeto) {
  if (!objeto) return [];

  return Object.entries(objeto).map(([nome, valor]) => ({
    nome,
    valor: Number(valor) || 0
  }));
}

// Gráfico de colunas
function desenharColunas(idContainer, nomes, valores) {
  const caixa = document.getElementById(idContainer);
  if (!caixa) return;

  caixa.innerHTML = "";

  const nums = valores.map(v => Number(v) || 0);
  const maximo = Math.max(...nums, 0);
  const posicaoMaior = nums.indexOf(maximo);

  nomes.forEach((nome, i) => {
    const coluna = criar("div", "coluna");
    const area = criar("div", "area-coluna");

    const altura = maximo > 0
      ? Math.max((nums[i] / maximo) * 100, nums[i] > 0 ? 4 : 0)
      : 0;

    const barra = criar(
      "div",
      i === posicaoMaior ? "barra-v destaque" : "barra-v"
    );

    barra.style.height = `${altura}%`;
    barra.title = `${nome}: ${moeda(nums[i])}`;

    area.appendChild(barra);
    coluna.appendChild(area);

    coluna.appendChild(
      criar("span", "rotulo-coluna", nome)
    );

    caixa.appendChild(coluna);
  });
}

// Gráfico de barras horizontais
function desenharBarrasHorizontais(idContainer, itens) {
  const caixa = document.getElementById(idContainer);
  if (!caixa) return;

  caixa.innerHTML = "";

  const lista = Array.isArray(itens) ? itens : [];

  if (!lista.length) {
    caixa.textContent = "Nenhum dado disponível.";
    return;
  }

  const maximo = Math.max(
    ...lista.map(item => Number(item.valor) || 0),
    0
  );

  lista.forEach(item => {
    const valor = Number(item.valor) || 0;

    const porcentagem = maximo > 0
      ? (valor / maximo) * 100
      : 0;

    const linha = criar("div", "linha-barra");

    linha.appendChild(
      criar("span", "nome-barra", item.nome)
    );

    const trilho = criar("div", "trilho-barra");
    const preenchimento = criar("div", "preenchimento-barra");

    preenchimento.style.width = `${porcentagem}%`;
    preenchimento.title = moeda(valor);

    trilho.appendChild(preenchimento);
    linha.appendChild(trilho);

    linha.appendChild(
      criar("span", "valor-barra", moeda(valor))
    );

    caixa.appendChild(linha);
  });
}

// Atualizar indicadores principais
function atualizarKPIs(registro) {
  const indicadores = {
    "kpi-faturamento": moeda(registro.faturamento),
    "kpi-vendas": Number(registro.vendas || 0).toLocaleString("pt-BR"),
    "kpi-itens": Number(registro.itensVendidos || 0).toLocaleString("pt-BR"),
    "kpi-ticket": moeda(registro.ticketMedio)
  };

  Object.entries(indicadores).forEach(([id, valor]) => {
    const elemento = document.getElementById(id);

    if (elemento) {
      elemento.textContent = valor;
    }
  });
}

// Obter dados
function obterBaseDados() {
  return window.DADOS || null;
}

// Selecionar filial
function selecionarRegistroFilial(base, filial) {
  if (base.filiais) {
    return base.filiais[filial] || base.filiais["Todas"];
  }

  return base;
}

// Atualizar dashboard inteiro
function atualizar(filialSelecionada = "Todas") {
  const base = obterBaseDados();

  if (!base) {
    console.error("Erro: dados.js não foi carregado.");
    return;
  }

  const registro = selecionarRegistroFilial(
    base,
    filialSelecionada
  );

  if (!registro) return;

  // Indicadores
  atualizarKPIs(registro);

  // Faturamento mensal
  const meses = objetoParaLista(registro.porMes);

  desenharColunas(
    "grafico-mes",
    meses.map(item => item.nome),
    meses.map(item => item.valor)
  );

  // Categorias
  desenharBarrasHorizontais(
    "grafico-categoria",
    objetoParaLista(registro.porCategoria)
  );

  // Formas de pagamento
  desenharBarrasHorizontais(
    "grafico-pagamento",
    objetoParaLista(registro.formasPagamento)
  );

  // Produtos mais vendidos em faturamento
  desenharBarrasHorizontais(
    "grafico-produtos",
    registro.topProdutos || []
  );

  // Faturamento por dia da semana
  const dias = objetoParaLista(registro.porDiaSemana);

  desenharColunas(
    "grafico-dia-semana",
    dias.map(item => item.nome),
    dias.map(item => item.valor)
  );

  // Heatmap: dados horários ainda não fornecidos
  const heatmap = document.getElementById("grafico-heatmap");

  if (heatmap) {
    heatmap.innerHTML = "";

    const mensagem = criar(
      "p",
      "sem-dados",
      "Dados de faturamento por horário não disponíveis."
    );

    heatmap.appendChild(mensagem);
  }

  // Atualizar botão ativo
  document.querySelectorAll(".btn-filial").forEach(botao => {
    botao.classList.toggle(
      "ativo",
      botao.dataset.filial === filialSelecionada
    );
  });
}

// Criar botões das filiais
function criarBotoes() {
  const base = obterBaseDados();

  const container = document.getElementById("filtros-filial");

  if (!container || !base || !base.filiais) return;

  container.innerHTML = "";

  Object.keys(base.filiais).forEach(nome => {
    const botao = criar("button", "btn-filial", nome);

    botao.type = "button";
    botao.dataset.filial = nome;

    botao.addEventListener("click", () => {
      atualizar(nome);
    });

    container.appendChild(botao);
  });
}

// Inicialização
document.addEventListener("DOMContentLoaded", () => {
  criarBotoes();
  atualizar("Todas");
});
