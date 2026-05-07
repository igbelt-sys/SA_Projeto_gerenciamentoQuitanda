// Centraliza os dados e as regras de negocio da quitanda.
class QuitandaModel {
    constructor() {
        this.produtos = []
        this.movimentacoes = []
        this.proximoProdutoId = 1
        this.proximaMovimentacaoId = 1
    }

    // Padroniza textos recebidos para evitar erros de comparacao
    normalizarTexto(valor) {
        return String(valor ?? '').trim()
    }

    // Gera uma chave de comparacao sem diferenca entre maiusculas e minusculas
    normalizarChave(valor) {
        return this.normalizarTexto(valor).toLowerCase()
    }

    // Retorno padrao para o controller tratar sucesso e erro de forma simples
    criarResultado(sucesso, mensagem, dados = null) {
        return {
            sucesso,
            mensagem,
            dados
        }
    }

    // Cria uma copia simples do produto para nao expor a referencia interna
    copiarProduto(produto) {
        return {
            id: produto.id,
            nome: produto.nome,
            categoria: produto.categoria,
            preco: produto.preco,
            quantidade: produto.quantidade
        }
    }

    // Cria uma copia da movimentacao para uso seguro fora do model
    copiarMovimentacao(movimentacao) {
        return {
            id: movimentacao.id,
            tipo: movimentacao.tipo,
            produtoId: movimentacao.produtoId,
            produtoNome: movimentacao.produtoNome,
            quantidade: movimentacao.quantidade,
            valorUnitario: movimentacao.valorUnitario,
            valorTotal: movimentacao.valorTotal,
            data: movimentacao.data
        }
    }

    // Permite cadastrar produto tanto por objeto quanto por parametros separados
    resolverDadosProduto(dadosProduto, categoria, preco, quantidade) {
        if (typeof dadosProduto === 'object' && dadosProduto !== null) {
            return {
                nome: dadosProduto.nome,
                categoria: dadosProduto.categoria,
                preco: dadosProduto.preco,
                quantidade: dadosProduto.quantidade
            }
        }

        return {
            nome: dadosProduto,
            categoria,
            preco,
            quantidade
        }
    }

    // Permite registrar entrada e venda com formatos de dados diferentes
    resolverDadosMovimentacao(dadosMovimentacao, quantidade, preco) {
        if (typeof dadosMovimentacao === 'object' && dadosMovimentacao !== null) {
            return {
                produtoId: dadosMovimentacao.produtoId,
                quantidade: dadosMovimentacao.quantidade,
                preco: dadosMovimentacao.preco
            }
        }

        return {
            produtoId: dadosMovimentacao,
            quantidade,
            preco
        }
    }

    // Verifica se um valor opcional foi realmente informado
    valorFoiInformado(valor) {
        return valor !== undefined && valor !== null && String(valor).trim() !== ''
    }

    // Validacoes basicas usadas pelas operacoes do sistema.
    validarNome(nome) {
        if (!this.normalizarTexto(nome)) {
            return 'Nome do produto e obrigatorio.'
        }

        return null
    }

    validarCategoria(categoria) {
        if (!this.normalizarTexto(categoria)) {
            return 'Categoria do produto e obrigatoria.'
        }

        return null
    }

    validarPreco(preco) {
        const precoConvertido = Number(preco)

        if (!Number.isFinite(precoConvertido) || precoConvertido < 0) {
            return 'Preco invalido.'
        }

        return null
    }

    validarQuantidade(quantidade, permiteZero = false) {
        const quantidadeConvertida = Number(quantidade)

        if (!Number.isFinite(quantidadeConvertida)) {
            return 'Quantidade invalida.'
        }

        if (permiteZero && quantidadeConvertida < 0) {
            return 'Quantidade nao pode ser negativa.'
        }

        if (!permiteZero && quantidadeConvertida <= 0) {
            return 'Quantidade deve ser maior que zero.'
        }

        return null
    }

    // Busca por id e por nome facilitam o uso no controller e na view
    buscarProdutoPorId(id) {
        const produtoId = Number(id)

        return this.produtos.find((produto) => produto.id === produtoId) || null
    }

    buscarProdutoPorNome(nome) {
        const nomeNormalizado = this.normalizarChave(nome)

        return this.produtos.find((produto) => this.normalizarChave(produto.nome) === nomeNormalizado) || null
    }

    // Toda alteracao de estoque gera uma movimentacao para manter o historico
    registrarMovimentacao(tipo, produto, quantidade) {
        const movimentacao = new Movimentacao(
            this.proximaMovimentacaoId,
            tipo,
            produto.id,
            produto.nome,
            quantidade,
            produto.preco
        )

        this.movimentacoes.push(movimentacao)
        this.proximaMovimentacaoId += 1

        return movimentacao
    }

    // Cadastra um novo produto e ja registra entrada inicial quando houver quantidade
    cadastrarProduto(dadosProduto, categoria, preco, quantidade) {
        const dados = this.resolverDadosProduto(dadosProduto, categoria, preco, quantidade)
        const erroNome = this.validarNome(dados.nome)
        const erroCategoria = this.validarCategoria(dados.categoria)
        const erroPreco = this.validarPreco(dados.preco)
        const erroQuantidade = this.validarQuantidade(dados.quantidade, true)

        if (erroNome) {
            return this.criarResultado(false, erroNome)
        }

        if (erroCategoria) {
            return this.criarResultado(false, erroCategoria)
        }

        if (erroPreco) {
            return this.criarResultado(false, erroPreco)
        }

        if (erroQuantidade) {
            return this.criarResultado(false, erroQuantidade)
        }

        if (this.buscarProdutoPorNome(dados.nome)) {
            return this.criarResultado(false, 'Ja existe um produto cadastrado com esse nome.')
        }

        const novoProduto = new Produto(
            this.proximoProdutoId,
            dados.nome,
            dados.categoria,
            dados.preco,
            dados.quantidade
        )

        this.produtos.push(novoProduto)
        this.proximoProdutoId += 1

        let movimentacao = null

        if (novoProduto.quantidade > 0) {
            movimentacao = this.registrarMovimentacao('entrada', novoProduto, novoProduto.quantidade)
        }

        return this.criarResultado(true, 'Produto cadastrado com sucesso.', {
            produto: this.copiarProduto(novoProduto),
            movimentacao: movimentacao ? this.copiarMovimentacao(movimentacao) : null
        })
    }

    // Registra reposicao no estoque e pode atualizar o preco do produto
    registrarEntrada(dadosMovimentacao, quantidade, preco) {
        const dados = this.resolverDadosMovimentacao(dadosMovimentacao, quantidade, preco)
        const produto = this.buscarProdutoPorId(dados.produtoId)

        if (!produto) {
            return this.criarResultado(false, 'Produto nao encontrado.')
        }

        const erroQuantidade = this.validarQuantidade(dados.quantidade)

        if (erroQuantidade) {
            return this.criarResultado(false, erroQuantidade)
        }

        if (this.valorFoiInformado(dados.preco)) {
            const erroPreco = this.validarPreco(dados.preco)

            if (erroPreco) {
                return this.criarResultado(false, erroPreco)
            }
        }

        try {
            if (this.valorFoiInformado(dados.preco)) {
                produto.atualizarPreco(dados.preco)
            }

            produto.adicionarQuantidade(dados.quantidade)
        } catch (erro) {
            return this.criarResultado(false, erro.message)
        }

        const movimentacao = this.registrarMovimentacao('entrada', produto, Number(dados.quantidade))

        return this.criarResultado(true, 'Entrada registrada com sucesso.', {
            produto: this.copiarProduto(produto),
            movimentacao: this.copiarMovimentacao(movimentacao)
        })
    }

    // Registra venda somente quando existe estoque suficiente
    registrarVenda(dadosMovimentacao, quantidade) {
        const dados = this.resolverDadosMovimentacao(dadosMovimentacao, quantidade)
        const produto = this.buscarProdutoPorId(dados.produtoId)

        if (!produto) {
            return this.criarResultado(false, 'Produto nao encontrado.')
        }

        const erroQuantidade = this.validarQuantidade(dados.quantidade)

        if (erroQuantidade) {
            return this.criarResultado(false, erroQuantidade)
        }

        try {
            produto.removerQuantidade(dados.quantidade)
        } catch (erro) {
            return this.criarResultado(false, erro.message)
        }

        const movimentacao = this.registrarMovimentacao('venda', produto, Number(dados.quantidade))

        return this.criarResultado(true, 'Venda registrada com sucesso.', {
            produto: this.copiarProduto(produto),
            movimentacao: this.copiarMovimentacao(movimentacao)
        })
    }

    // Listagens retornam copias para proteger os dados internos
    listarProdutos() {
        return this.produtos.map((produto) => this.copiarProduto(produto))
    }

    listarMovimentacoes(){
        return this.movimentacoes.map((movimentacao) => this.copiarMovimentacao(movimentacao))
    }
}
