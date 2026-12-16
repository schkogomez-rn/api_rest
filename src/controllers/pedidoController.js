// ============================================================================
// Arquivo: src/controllers/pedidoController.js
// Camada: Controller (Interface HTTP)
// Objetivo: Receber as requisicoes HTTP relacionadas a Pedidos, chamar o
//           pedidoService e devolver respostas JSON padronizadas com o status
//           HTTP correspondente (200 OK, 201 Created, etc.).
// ============================================================================

const pedidoService = require('../services/pedidoService');

/**
 * GET /pedidos -> Lista todos os pedidos com os dados do produto vinculado (HTTP 200).
 */
async function listar(req, res, next) {
  try {
    const pedidos = await pedidoService.listarPedidos();
    return res.status(200).json(pedidos);
  } catch (erro) {
    return next(erro);
  }
}

/**
 * GET /pedidos/:id -> Busca um pedido especifico pelo ID informado na URL (HTTP 200).
 */
async function buscarPorId(req, res, next) {
  try {
    const pedido = await pedidoService.buscarPedidoPorId(req.params.id);
    return res.status(200).json(pedido);
  } catch (erro) {
    return next(erro);
  }
}

/**
 * POST /pedidos -> Registra um novo pedido com valor_total calculado (HTTP 201 Created).
 */
async function criar(req, res, next) {
  try {
    const novoPedido = await pedidoService.criarPedido(req.body);
    return res.status(201).json(novoPedido);
  } catch (erro) {
    return next(erro);
  }
}

/**
 * PUT /pedidos/:id -> Atualiza dados de um pedido existente e recalcula total (HTTP 200).
 */
async function atualizar(req, res, next) {
  try {
    const pedidoAtualizado = await pedidoService.atualizarPedido(
      req.params.id,
      req.body
    );
    return res.status(200).json(pedidoAtualizado);
  } catch (erro) {
    return next(erro);
  }
}

/**
 * DELETE /pedidos/:id -> Exclui um pedido pelo ID e retorna mensagem de confirmacao (HTTP 200).
 */
async function excluir(req, res, next) {
  try {
    const pedidoRemovido = await pedidoService.excluirPedido(req.params.id);
    return res.status(200).json({
      mensagem: 'Pedido removido com sucesso.',
      pedido: pedidoRemovido,
    });
  } catch (erro) {
    return next(erro);
  }
}

module.exports = {
  listar,
  buscarPorId,
  criar,
  atualizar,
  excluir,
};
