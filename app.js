// espero o html terminar de carregar para nao tentar montar o mvc antes da hora
document.addEventListener('DOMContentLoaded', () => {
    // aqui eu instancio cada camada separada como a arquitetura pede
    const model = new QuitandaModel()
    const view = new QuitandaView()
    const controller = new QuitandaController(model, view)

    // depois de ligar as pecas o controller assume o fluxo da aplicacao
    controller.iniciar()
})
