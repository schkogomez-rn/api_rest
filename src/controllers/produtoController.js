// ============================================================================
// Arquivo: src/controllers/produtoController.js
// Camada: Controller (Interface HTTP)
// Objetivo: Receber requisicoes HTTP (req), extrair parametros/corpo (req.params
//           e req.body), acionar a camada Service e devolver a resposta JSON com
//           o codigo de status HTTP adequado. Erros sao repassados via next(erro)
//           para o middleware centralizado de tratamento de erros.
// ============================================================================

const produtoService = require('../services/produtoService');

/**
 * GET /produtos -> Retorna lista de todos os produtos (HTTP 200 OK).
 */
async function listar(req, res, next) {
  try {
    const produtos = await produtoService.listarProdutos();
    return res.status(200).json(produtos);
  } catch (erro) {
    // Encaminha qualquer excecao para o middleware errorHandler
    return next(erro);
  }
}

/**
 * GET /produtos/:id -> Busca um produto especifico pelo ID na URL (HTTP 200 OK).
 */
async function buscarPorId(req, res, next) {
  try {
    // req.params.id contem o segmento dinamico ':id' definido na rota
    const produto = await produtoService.buscarProdutoPorId(req.params.id);
    return res.status(200).json(produto);
  } catch (erro) {
    return next(erro);
  }
}

/**
 * POST /produtos -> Cria um novo produto com os dados enviados no JSON (HTTP 201 Created).
 */
async function criar(req, res, next) {
  try {
    // req.body contem o JSON enviado pelo cliente (convertido pelo express.json())
    const novoProduto = await produtoService.criarProduto(req.body);
    return res.status(201).json(novoProduto);
  } catch (erro) {
    return next(erro);
  }
}

/**
 * PUT /produtos/:id -> Atualiza os dados de um produto existente (HTTP 200 OK).
 */
async function atualizar(req, res, next) {
  try {
    const produtoAtualizado = await produtoService.atualizarProduto(
      req.params.id,
      req.body
    );
    return res.status(200).json(produtoAtualizado);
  } catch (erro) {
    return next(erro);
  }
}

/**
 * DELETE /produtos/:id -> Remove um produto e retorna confirmacao em JSON (HTTP 200 OK).
 */
async function excluir(req, res, next) {
  try {
    const produtoRemovido = await produtoService.excluirProduto(req.params.id);
    return res.status(200).json({
      mensagem: 'Produto removido com sucesso.',
      produto: produtoRemovido,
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
