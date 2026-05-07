// a view cuida da tela
// ela escuta o usuario, entrega os dados para o controller e depois desenha o retorno
class QuitandaView {
    constructor() {
        // eu busco os elementos uma vez no comeco para nao ficar repetindo getelementbyid o tempo todo
        this.formCadastro = document.getElementById('form-cadastro')
        this.formEntrada = document.getElementById('form-entrada')
        this.formVenda = document.getElementById('form-venda')
        this.selectEntradaProduto = document.getElementById('entrada-produto-id')
        this.selectVendaProduto = document.getElementById('venda-produto-id')
        this.tabelaProdutos = document.getElementById('tabela-produtos')
        this.tabelaMovimentacoes = document.getElementById('tabela-movimentacoes')
        this.totalProdutos = document.getElementById('total-produtos')
        this.mensagem = document.getElementById('mensagem')
        this.timeoutMensagem = null
    }

    // formdata pega os campos do formulario do jeito que o navegador ja entende
    // object fromentries transforma isso num objeto simples e bem pratico para o controller
    obterDadosFormulario(formulario) {
        const dados = new FormData(formulario)

        return Object.fromEntries(dados.entries())
    }

    // deixo a formatacao de moeda aqui porque isso e responsabilidade de exibicao
    // o model trabalha com numero puro e a view decide como mostrar
    formatarMoeda(valor) {
        return Number(valor).toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        })
    }

    // cada bind conecta um formulario da tela com um metodo do controller
    // o preventdefault existe para a pagina nao recarregar ao enviar o form
    bindCadastrarProduto(handler) {
        if (!this.formCadastro) {
            return
        }

        this.formCadastro.addEventListener('submit', (evento) => {
            evento.preventDefault()
            handler(this.obterDadosFormulario(this.formCadastro))
        })
    }

    // aqui a logica e igual ao cadastro, muda so o formulario de origem
    bindRegistrarEntrada(handler) {
        if (!this.formEntrada) {
            return
        }

        this.formEntrada.addEventListener('submit', (evento) => {
            evento.preventDefault()
            handler(this.obterDadosFormulario(this.formEntrada))
        })
    }

    // separar os binds assim deixa claro qual evento chama qual acao
    bindRegistrarVenda(handler) {
        if (!this.formVenda) {
            return
        }

        this.formVenda.addEventListener('submit', (evento) => {
            evento.preventDefault()
            handler(this.obterDadosFormulario(this.formVenda))
        })
    }

    // essa tabela reflete o estado atual do estoque
    // sempre que o controller pedir atualizacao ela e redesenhada do zero
    renderizarProdutos(produtos) {
        if (!this.tabelaProdutos) {
            return
        }

        this.totalProdutos.textContent = `${produtos.length} produto(s) cadastrado(s)`

        if (!produtos.length) {
            this.tabelaProdutos.innerHTML = '<tr><td class="vazio" colspan="5">Nenhum produto cadastrado.</td></tr>'
            return
        }

        // map monta cada linha e join junta tudo em uma string so para jogar no tbody
        this.tabelaProdutos.innerHTML = produtos.map((produto) => `
            <tr>
                <td>${produto.id}</td>
                <td>${produto.nome}</td>
                <td>${produto.categoria}</td>
                <td>${this.formatarMoeda(produto.preco)}</td>
                <td>${produto.quantidade}</td>
            </tr>
        `).join('')
    }

    // no historico eu inverto a ordem para mostrar o mais recente primeiro
    // assim quem usa o sistema bate o olho no que acabou de acontecer
    renderizarMovimentacoes(movimentacoes) {
        if (!this.tabelaMovimentacoes) {
            return
        }

        if (!movimentacoes.length) {
            this.tabelaMovimentacoes.innerHTML = '<tr><td class="vazio" colspan="7">Nenhuma movimentacao registrada.</td></tr>'
            return
        }

        const movimentacoesOrdenadas = [...movimentacoes].reverse()

        this.tabelaMovimentacoes.innerHTML = movimentacoesOrdenadas.map((movimentacao) => `
            <tr>
                <td>${movimentacao.id}</td>
                <td><span class="tipo tipo-${movimentacao.tipo}">${movimentacao.tipo}</span></td>
                <td>${movimentacao.produtoNome}</td>
                <td>${movimentacao.quantidade}</td>
                <td>${this.formatarMoeda(movimentacao.valorUnitario)}</td>
                <td>${this.formatarMoeda(movimentacao.valorTotal)}</td>
                <td>${movimentacao.data}</td>
            </tr>
        `).join('')
    }

    // os dois selects usam a mesma lista de produtos para entrada e venda
    renderizarOpcoesProdutos(produtos) {
        this.preencherSelectProdutos(this.selectEntradaProduto, produtos)
        this.preencherSelectProdutos(this.selectVendaProduto, produtos)
    }

    // esse metodo reaproveita a montagem dos options e evita codigo duplicado
    preencherSelectProdutos(select, produtos) {
        if (!select) {
            return
        }

        // guardo o valor atual para nao fazer o usuario perder a selecao quando a tela atualizar
        const valorAtual = select.value
        const opcoes = produtos.map((produto) => `
            <option value="${produto.id}">${produto.nome} (${produto.quantidade} un)</option>
        `).join('')

        select.innerHTML = `<option value="">Selecione um produto</option>${opcoes}`

        if (produtos.some((produto) => String(produto.id) === valorAtual)) {
            select.value = valorAtual
        }
    }

    // a mensagem some sozinha depois de alguns segundos para nao poluir a interface
    // o cleartimeout evita sumicos errados quando o usuario faz varias acoes seguidas
    mostrarMensagem(texto, tipo) {
        if (!this.mensagem) {
            return
        }

        this.mensagem.textContent = texto
        this.mensagem.className = `mensagem mensagem--${tipo}`

        clearTimeout(this.timeoutMensagem)
        this.timeoutMensagem = setTimeout(() => {
            this.mensagem.textContent = ''
            this.mensagem.className = 'mensagem'
        }, 3500)
    }

    // no cadastro eu volto a quantidade para zero porque esse campo nasce com valor padrao
    limparFormularioCadastro() {
        if (!this.formCadastro) {
            return
        }

        this.formCadastro.reset()
        this.formCadastro.elements.quantidade.value = '0'
    }

    // nos outros dois formularios o reset padrao ja resolve
    limparFormularioEntrada() {
        if (this.formEntrada) {
            this.formEntrada.reset()
        }
    }

    // mesma ideia aqui
    limparFormularioVenda() {
        if (this.formVenda) {
            this.formVenda.reset()
        }
    }
}
