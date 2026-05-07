// cada vez que algo entra ou sai do estoque a gente cria um registro desse
// isso deixa o sistema com memoria do que aconteceu e ajuda na conferencia depois
class Movimentacao {
    constructor(id, tipo, produtoId, produtoNome, quantidade, valorUnitario, data) {
        this.id = id
        this.tipo = tipo
        this.produtoId = produtoId
        this.produtoNome = produtoNome
        // quantidade e valor vem como numero para facilitar conta e exibicao
        this.quantidade = Number(quantidade)
        this.valorUnitario = Number(valorUnitario)
        // eu ja salvo o total pronto porque isso simplifica a tabela e evita recalculo depois
        this.valorTotal = this.quantidade * this.valorUnitario
        // se nenhuma data for passada o proprio momento da operacao vira referencia no historico
        this.data = data || new Date().toLocaleString('pt-BR')
    }
}
