// essa classe guarda os dados de um produto e tambem protege as regras mais basicas dele
// a ideia aqui e nao deixar qualquer parte do sistema mexer no estoque de qualquer jeito
class Produto {
    constructor(id, nome, categoria, preco, quantidade) {
        // ja converto e limpo tudo na entrada para o objeto se criaart padronizado
        this.id = id
        this.nome = String(nome).trim()
        this.categoria = String(categoria).trim()
        this.preco = Number(preco)
        this.quantidade = Number(quantidade)
    }

    // mudar preco parece simples, mas sem validar aqui seria facil deixar numero quebrado ou negativo
    atualizarPreco(novoPreco) {
        const preco = Number(novoPreco)

        if (!Number.isFinite(preco) || preco < 0) {
            throw new Error('Preco invalido.')
        }

        this.preco = preco
    }

    // a entrada sempre precisa ser maior que zero porque adicionar zero nao muda nada
    // deixar essa validacao aqui ajuda caso outro arquivo tente usar a classe direto no futuro
    adicionarQuantidade(valor) {
        const quantidade = Number(valor)

        if (!Number.isFinite(quantidade) || quantidade <= 0) {
            throw new Error('Quantidade de entrada invalida.')
        }

        this.quantidade += quantidade
    }

    // a venda tambem passa por aqui para impedir que o estoque fique negativo
    // mesmo que o controller ou o model falhem, essa ultima trava continua protegendo o dado
    removerQuantidade(valor) {
        const quantidade = Number(valor)

        if (!Number.isFinite(quantidade) || quantidade <= 0) {
            throw new Error('Quantidade de venda invalida.')
        }

        if (quantidade > this.quantidade) {
            throw new Error('Estoque insuficiente para a venda.')
        }

        this.quantidade -= quantidade
    }
}
