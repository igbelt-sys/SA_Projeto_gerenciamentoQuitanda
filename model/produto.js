// Representa um produto da quitanda e encapsula as regras basicas de estoque
class Produto {
    constructor(id, nome, categoria, preco, quantidade) {
        this.id = id
        this.nome = String(nome).trim()
        this.categoria = String(categoria).trim()
        this.preco = Number(preco)
        this.quantidade = Number(quantidade)
    }

    // Atualiza o preco atual do produto com validacao
    atualizarPreco(novoPreco) {
        const preco = Number(novoPreco)

        if (!Number.isFinite(preco) || preco < 0) {
            throw new Error('Preco invalido.')
        }

        this.preco = preco
    }

    // Soma unidades ao estoque do produto.
    adicionarQuantidade(valor) {
        const quantidade = Number(valor)

        if (!Number.isFinite(quantidade) || quantidade <= 0) {
            throw new Error('Quantidade de entrada invalida.')
        }

        this.quantidade += quantidade
    }

    // Remove unidades do estoque, impedindo saldo negativo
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
