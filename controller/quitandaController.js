// faz a ponte entre o model e a view
// aqui ficam as acoes que o usuario dispara na interface
class QuitandaController {
    constructor(model, view) {
        this.model = model
        this.view = view

        // faz o bind dos metodos para manter o contexto da classe nos eventos
        this.handleCadastrarProduto = this.handleCadastrarProduto.bind(this)
        this.handleRegistrarEntrada = this.handleRegistrarEntrada.bind(this)
        this.handleRegistrarVenda = this.handleRegistrarVenda.bind(this)
    }

    // inicia o fluxo principal do sistema
    // primeiro valida se recebeu model e view
    // depois conecta os eventos e desenha os dados na tela
    iniciar() {
        this.validarDependencias()
        this.configurarEventos()
        this.atualizarTela()
    }

    // garante que o controller recebeu as camadas que precisa para funcionar
    validarDependencias() {
        if (!this.model) {
            throw new Error('o controller precisa de um model')
        }

        if (!this.view) {
            throw new Error('o controller precisa de uma view')
        }
    }

    // conecta os metodos da view com os metodos do controller
    // a view deve chamar esses callbacks quando o usuario enviar os formularios
    configurarEventos() {
        this.chamarMetodoView('bindCadastrarProduto', this.handleCadastrarProduto)
        this.chamarMetodoView('bindRegistrarEntrada', this.handleRegistrarEntrada)
        this.chamarMetodoView('bindRegistrarVenda', this.handleRegistrarVenda)
    }

    // atualiza todos os dados exibidos na interface
    // busca as informacoes no model e entrega para a view renderizar
    atualizarTela() {
        const produtos = this.model.listarProdutos()
        const movimentacoes = this.model.listarMovimentacoes()

        this.chamarMetodoView('renderizarProdutos', produtos)
        this.chamarMetodoView('renderizarMovimentacoes', movimentacoes)
        this.chamarMetodoView('renderizarOpcoesProdutos', produtos)
    }

    // centraliza a chamada de metodos da view
    // isso evita repetir varios ifs antes de cada chamada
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

    // exibe a mensagem de sucesso ou erro que veio do model
    mostrarMensagem(resultado) {
        const tipoMensagem = resultado.sucesso ? 'sucesso' : 'erro'

        this.chamarMetodoView('mostrarMensagem', resultado.mensagem, tipoMensagem)
    }

    // limpa apenas o formulario que acabou de ser usado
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

    // concentra o fluxo depois de cada operacao
    // mostra a mensagem e atualiza a tela quando a acao da certo
    tratarResultado(resultado, tipoFormulario) {
        this.mostrarMensagem(resultado)

        if (!resultado.sucesso) {
            return resultado
        }

        this.atualizarTela()
        this.limparFormulario(tipoFormulario)

        return resultado
    }

    // recebe os dados do formulario de cadastro e envia para o model
    handleCadastrarProduto(dadosProduto) {
        const resultado = this.model.cadastrarProduto(dadosProduto)

        return this.tratarResultado(resultado, 'cadastro')
    }

    // recebe os dados de entrada de estoque e envia para o model
    handleRegistrarEntrada(dadosEntrada) {
        const resultado = this.model.registrarEntrada(dadosEntrada)

        return this.tratarResultado(resultado, 'entrada')
    }

    // recebe os dados da venda e envia para o model
    handleRegistrarVenda(dadosVenda) {
        const resultado = this.model.registrarVenda(dadosVenda)

        return this.tratarResultado(resultado, 'venda')
    }
}
