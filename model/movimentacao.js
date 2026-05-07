// Registra cada entrada ou venda para manter o historico da quitanda.
class Movimentacao {
    constructor(id, tipo, produtoId, produtoNome, quantidade, valorUnitario, data) {
        this.id = id
        this.tipo = tipo
        this.produtoId = produtoId
        this.produtoNome = produtoNome
        this.quantidade = Number(quantidade)
        this.valorUnitario = Number(valorUnitario)
        // O valor total facilita a exibicao no historico e em relatorios simples
        this.valorTotal = this.quantidade * this.valorUnitario
        this.data = data || new Date().toLocaleString('pt-BR')
    }
}
