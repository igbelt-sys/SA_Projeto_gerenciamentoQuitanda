// o controller faz a conversa entre tela e regra de negocio
// ele nao guarda html nem regra pesada, ele so organiza o fluxo
class QuitandaController {
    constructor(model, view) {
        this.model = model
        this.view = view

        // o bind evita perder o this quando esses metodos forem usados como callback nos eventos
        this.handleCadastrarProduto = this.handleCadastrarProduto.bind(this)
        this.handleRegistrarEntrada = this.handleRegistrarEntrada.bind(this)
        this.handleRegistrarVenda = this.handleRegistrarVenda.bind(this)
    }

    // esse e o ponto de partida da aplicacao
    // primeiro garante as dependencias, depois conecta eventos e por fim desenha a tela
    iniciar() {
        this.validarDependencias()
        this.configurarEventos()
        this.atualizarTela()
    }

    // se model ou view nao existirem o sistema ate pode carregar, mas nao vai funcionar direito
    // entao falhar cedo aqui ajuda a descobrir erro de montagem
    validarDependencias() {
        if (!this.model) {
            throw new Error('o controller precisa de um model')
        }

        if (!this.view) {
            throw new Error('o controller precisa de uma view')
        }
    }

    // aqui eu digo para cada formulario qual acao do controller ele deve chamar
    // isso deixa a view desacoplada da regra de negocio
    configurarEventos() {
        this.chamarMetodoView('bindCadastrarProduto', this.handleCadastrarProduto)
        this.chamarMetodoView('bindRegistrarEntrada', this.handleRegistrarEntrada)
        this.chamarMetodoView('bindRegistrarVenda', this.handleRegistrarVenda)
    }

    // sempre que algo muda eu busco uma foto nova do estado atual e mando a view redesenhar
    atualizarTela() {
        const produtos = this.model.listarProdutos()
        const movimentacoes = this.model.listarMovimentacoes()

        this.chamarMetodoView('renderizarProdutos', produtos)
        this.chamarMetodoView('renderizarMovimentacoes', movimentacoes)
        this.chamarMetodoView('renderizarOpcoesProdutos', produtos)
    }

    // esse helper existe para evitar repetir checagem de metodo antes de cada chamada na view
    chamarMetodoView(nomeMetodo, ...args) {
        if (!this.view) {
            return null
        }

        const metodo = this.view[nomeMetodo]

        if (typeof metodo !== 'function') {
            return null
        }

        return metodo.apply(this.view, args)
    }

    // o model devolve sucesso ou erro e aqui eu transformo isso em feedback visual
    mostrarMensagem(resultado) {
        const tipoMensagem = resultado.sucesso ? 'sucesso' : 'erro'

        this.chamarMetodoView('mostrarMensagem', resultado.mensagem, tipoMensagem)
    }

    // limpar so o formulario usado deixa a experiencia mais natural para quem esta operando a tela
    limparFormulario(tipoFormulario) {
        if (tipoFormulario === 'cadastro') {
            this.chamarMetodoView('limparFormularioCadastro')
            return
        }

        if (tipoFormulario === 'entrada') {
            this.chamarMetodoView('limparFormularioEntrada')
            return
        }

        if (tipoFormulario === 'venda') {
            this.chamarMetodoView('limparFormularioVenda')
        }
    }

    // esse metodo junta o comportamento comum depois de cada operacao
    // mostrar mensagem sempre, atualizar tela so quando der certo
    tratarResultado(resultado, tipoFormulario) {
        this.mostrarMensagem(resultado)

        if (!resultado.sucesso) {
            return resultado
        }

        this.atualizarTela()
        this.limparFormulario(tipoFormulario)

        return resultado
    }

    // daqui para baixo cada handler pega os dados crus da view e delega a regra para o model
    handleCadastrarProduto(dadosProduto) {
        const resultado = this.model.cadastrarProduto(dadosProduto)

        return this.tratarResultado(resultado, 'cadastro')
    }

    // entrada de estoque segue o mesmo fluxo padrao
    handleRegistrarEntrada(dadosEntrada) {
        const resultado = this.model.registrarEntrada(dadosEntrada)

        return this.tratarResultado(resultado, 'entrada')
    }

    // venda tambem usa o mesmo fechamento para manter o controller consistente
    handleRegistrarVenda(dadosVenda) {
        const resultado = this.model.registrarVenda(dadosVenda)

        return this.tratarResultado(resultado, 'venda')
    }
}
