// aqui fica o principal das regras de negocio
// o controller pede as acoes e o model decide se pode ou nao pode
class QuitandaModel {
  constructor() {
    // como esse projeto e frontend puro os dados ficam em memoria enquanto a pagina estiver aberta
    this.produtos = [];
    this.movimentacoes = [];
    // esses contadores servem para cada novo item nascer com um id unico
    this.proximoProdutoId = 1;
    this.proximaMovimentacaoId = 1;
  }

  // aqui eu garanto que qualquer texto venha como string e sem espaco sobrando
  // para que na hora da comparacao seja mais facil e evitare erros
  normalizarTexto(valor) {
    return String(valor ?? "").trim();
  }

  // essa chave existe para BANANA e banana serem tratadas como a mesma coisa
  normalizarChave(valor) {
    return this.normalizarTexto(valor).toLowerCase();
  }

  // ao devolver sempre o mesmo formato eu deixo o controller bem mais simples de ler
  // ele so olha se deu certo, pega a mensagem e decide o que mostrar na tela
  criarResultado(sucesso, mensagem, dados = null) {
    return {
      sucesso,
      mensagem,
      dados,
    };
  }

  // aqui eu devolvo so uma copia do produto
  // assim a view consegue ler os dados sem correr o risco de alterar o estoque direto
  copiarProduto(produto) {
    return {
      id: produto.id,
      nome: produto.nome,
      categoria: produto.categoria,
      preco: produto.preco,
      quantidade: produto.quantidade,
    };
  }

  // mesma ideia do produto, a view pode ler a movimentacao mas nao deve editar o historico
  copiarMovimentacao(movimentacao) {
    return {
      id: movimentacao.id,
      tipo: movimentacao.tipo,
      produtoId: movimentacao.produtoId,
      produtoNome: movimentacao.produtoNome,
      quantidade: movimentacao.quantidade,
      valorUnitario: movimentacao.valorUnitario,
      valorTotal: movimentacao.valorTotal,
      data: movimentacao.data,
    };
  }

  // esse ajuste deixa o metodo mais flexivel
  // se um dia voce quiser chamar ele por objeto ou por parametros separados os dois jeitos funcionam
  resolverDadosProduto(dadosProduto, categoria, preco, quantidade) {
    // se os dados do produto vieram como objeto e nao sao nulos
    // entao eu pego os campos desse objeto e devolvo em um formato padrao
    if (typeof dadosProduto === "object" && dadosProduto !== null) {
      return {
        nome: dadosProduto.nome,
        categoria: dadosProduto.categoria,
        preco: dadosProduto.preco,
        quantidade: dadosProduto.quantidade,
      };
    }

    return {
      nome: dadosProduto,
      categoria,
      preco,
      quantidade,
    };
  }

  // mesma coisa para entrada e venda
  resolverDadosMovimentacao(dadosMovimentacao, quantidade, preco) {
    if (typeof dadosMovimentacao === "object" && dadosMovimentacao !== null) {
      return {
        produtoId: dadosMovimentacao.produtoId,
        quantidade: dadosMovimentacao.quantidade,
        preco: dadosMovimentacao.preco,
      };
    }

    return {
      produtoId: dadosMovimentacao,
      quantidade,
      preco,
    };
  }

  // em alguns casos o preco e opcional, entao eu preciso saber se veio vazio de verdade
  valorFoiInformado(valor) {
    // retorna true so quando o valor realmente foi informado
    // se vier undefined null ou vazio depois de tirar os espacos retorna false
    return valor !== undefined && valor !== null && String(valor).trim() !== "";
  }

  // essas validacoes deixam o codigo das operacoes mais limpo
  // ao inves de repetir tudo dentro de cadastro eu crio tudo aqui e depois so chamo as validações
  //para nome:
  validarNome(nome) {
    if (!this.normalizarTexto(nome)) {
      return "Nome do produto e obrigatorio.";
    }

    return null;
  }
  // para categoria:
  validarCategoria(categoria) {
    if (!this.normalizarTexto(categoria)) {
      return "Categoria do produto e obrigatoria.";
    }

    return null;
  }
  //para preço:
  validarPreco(preco) {
    const precoConvertido = Number(preco);

    if (!Number.isFinite(precoConvertido) || precoConvertido < 0) {
      return "Preco invalido.";
    }

    return null;
  }
  //para quantidade:
  validarQuantidade(quantidade, permiteZero = false) {
    const quantidadeConvertida = Number(quantidade);

    if (!Number.isFinite(quantidadeConvertida)) {
      return "Quantidade invalida.";
    }

    // no cadastro eu aceito zero porque um produto pode ser criado sem um estoque inicial
    if (permiteZero && quantidadeConvertida < 0) {
      return "Quantidade nao pode ser negativa.";
    }

    // nos outros casos faz mais sentido exigir pelo menos uma unidade
    if (!permiteZero && quantidadeConvertida <= 0) {
      return "Quantidade deve ser maior que zero.";
    }

    return null;
  }

  // buscar por id e o caminho mais seguro quando o usuario escolhe um item do select
  buscarProdutoPorId(id) {
    const produtoId = Number(id);

    return this.produtos.find((produto) => produto.id === produtoId) || null;
  }

  // essa busca por nome existe principalmente para impedir cadastro duplicado
  // no cadastro o usuario informa o nome do produto e nao um id
  buscarProdutoPorNome(nome) {
    const nomeNormalizado = this.normalizarChave(nome);

    return (
      this.produtos.find(
        (produto) => this.normalizarChave(produto.nome) === nomeNormalizado,
      ) || null
    );
  }

  // toda alteracao de estoque passa por esse registro para o historico nao ficar furado
  registrarMovimentacao(tipo, produto, quantidade) {
    const movimentacao = new Movimentacao(
      this.proximaMovimentacaoId,
      tipo,
      produto.id,
      produto.nome,
      quantidade,
      produto.preco,
    );

    this.movimentacoes.push(movimentacao);
    this.proximaMovimentacaoId += 1;

    return movimentacao;
  }

  // no cadastro valido tudo antes de criar o objeto
  // isso evita colocar produto quebrado dentro da lista
  cadastrarProduto(dadosProduto, categoria, preco, quantidade) {
    const dados = this.resolverDadosProduto(
      dadosProduto,
      categoria,
      preco,
      quantidade,
    );
    const erroNome = this.validarNome(dados.nome);
    const erroCategoria = this.validarCategoria(dados.categoria);
    const erroPreco = this.validarPreco(dados.preco);
    const erroQuantidade = this.validarQuantidade(dados.quantidade, true);

    if (erroNome) {
      return this.criarResultado(false, erroNome);
    }

    if (erroCategoria) {
      return this.criarResultado(false, erroCategoria);
    }

    if (erroPreco) {
      return this.criarResultado(false, erroPreco);
    }

    if (erroQuantidade) {
      return this.criarResultado(false, erroQuantidade);
    }

    if (this.buscarProdutoPorNome(dados.nome)) {
      return this.criarResultado(
        false,
        "Ja existe um produto cadastrado com esse nome.",
      );
    }

    // so depois de todas as validacoes o produto entra mesmo no sistema
    const novoProduto = new Produto(
      this.proximoProdutoId,
      dados.nome,
      dados.categoria,
      dados.preco,
      dados.quantidade,
    );

    this.produtos.push(novoProduto);
    this.proximoProdutoId += 1;

    let movimentacao = null;

    // se o produto ja nascer com quantidade eu registro isso como entrada inicial
    // assim o historico faz sentifo desde o comeco 
    if (novoProduto.quantidade > 0) {
      movimentacao = this.registrarMovimentacao(
        "entrada",
        novoProduto,
        novoProduto.quantidade,
      );
    }

    return this.criarResultado(true, "Produto cadastrado com sucesso.", {
      produto: this.copiarProduto(novoProduto),
      movimentacao: movimentacao ? this.copiarMovimentacao(movimentacao) : null,
    });
  }

  // entrada de estoque pode acontecer com ou sem troca de preco
  // por isso eu valido o preco so quando o usuario preenche esse campo
  registrarEntrada(dadosMovimentacao, quantidade, preco) {
    const dados = this.resolverDadosMovimentacao(
      dadosMovimentacao,
      quantidade,
      preco,
    );
    const produto = this.buscarProdutoPorId(dados.produtoId);

    if (!produto) {
      return this.criarResultado(false, "Produto nao encontrado.");
    }

    const erroQuantidade = this.validarQuantidade(dados.quantidade);

    if (erroQuantidade) {
      return this.criarResultado(false, erroQuantidade);
    }

    if (this.valorFoiInformado(dados.preco)) {
      const erroPreco = this.validarPreco(dados.preco);

      if (erroPreco) {
        return this.criarResultado(false, erroPreco);
      }
    }

    try {
      // primeiro atualiza o preco se o usuario informou um novo valor
      if (this.valorFoiInformado(dados.preco)) {
        produto.atualizarPreco(dados.preco);
      }

      // depois soma a quantidade no estoque
      produto.adicionarQuantidade(dados.quantidade);
    } catch (erro) {
      return this.criarResultado(false, erro.message);
    }

    const movimentacao = this.registrarMovimentacao(
      "entrada",
      produto,
      Number(dados.quantidade),
    );

    return this.criarResultado(true, "Entrada registrada com sucesso.", {
      produto: this.copiarProduto(produto),
      movimentacao: this.copiarMovimentacao(movimentacao),
    });
  }

  // vender e basicamente o caminho contrario da entrada
  // a diferenca e que aqui a regra critica e nao deixar faltar estoque
  registrarVenda(dadosMovimentacao, quantidade) {
    const dados = this.resolverDadosMovimentacao(dadosMovimentacao, quantidade);
    const produto = this.buscarProdutoPorId(dados.produtoId);

    if (!produto) {
      return this.criarResultado(false, "Produto nao encontrado.");
    }

    const erroQuantidade = this.validarQuantidade(dados.quantidade);

    if (erroQuantidade) {
      return this.criarResultado(false, erroQuantidade);
    }

    try {
      produto.removerQuantidade(dados.quantidade);
    } catch (erro) {
      return this.criarResultado(false, erro.message);
    }

    // so registro a venda depois que a baixa no estoque foi aceita
    const movimentacao = this.registrarMovimentacao(
      "venda",
      produto,
      Number(dados.quantidade),
    );

    return this.criarResultado(true, "Venda registrada com sucesso.", {
      produto: this.copiarProduto(produto),
      movimentacao: this.copiarMovimentacao(movimentacao),
    });
  }

  // a view precisa ler os produtos mas nao precisa receber a referencia original
  listarProdutos() {
    return this.produtos.map((produto) => this.copiarProduto(produto));
  }

  // o mesmo vale para o historico
  listarMovimentacoes() {
    return this.movimentacoes.map((movimentacao) =>
      this.copiarMovimentacao(movimentacao),
    );
  }
}
