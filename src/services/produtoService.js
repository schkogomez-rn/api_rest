// ============================================================================
// Arquivo: src/services/produtoService.js
// Camada: Service (Regras de Negocio e Validacoes)
// Objetivo: Centralizar as validacoes dos dados de Produto e orquestrar as
//           chamadas ao produtoRepository. Quando alguma regra falha, lanca
//           um erro com 'statusCode' HTTP adequado (400 ou 404).
// ============================================================================

const produtoRepository = require('../repositories/produtoRepository');

/**
 * Funcao auxiliar para padronizar erros de negocio.
 * Anexa a propriedade 'statusCode' ao objeto Error padrao do JavaScript
 * para que o middleware global (errorHandler.js) saiba qual codigo HTTP devolver.
 */
function criarErro(mensagem, statusCode) {
  const erro = new Error(mensagem);
  erro.statusCode = statusCode;
  return erro;
}

/**
 * Valida e sanitiza (limpa espacos e converte tipos) os dados de um produto
 * antes de envia-los para o banco de dados.
 */
function validarDadosProduto({ nome, categoria, preco, estoque }) {
  // 1. Verifica campos textuais obrigatorios (evita strings vazias ou apenas espacos)
  if (!nome || !String(nome).trim() || !categoria || !String(categoria).trim()) {
    throw criarErro('Nome e categoria sao obrigatorios.', 400);
  }

  // 2. Converte preco e estoque para numero (caso tenham chegado como texto no JSON)
  const precoNum = Number(preco);
  // Se o estoque nao for enviado na requisicao, assume 0 como valor padrao
  const estoqueNum = estoque !== undefined ? Number(estoque) : 0;

  // 3. Regra de negocio: o preco precisa ser um numero valido e positivo (> 0)
  if (isNaN(precoNum) || precoNum <= 0) {
    throw criarErro('Informe um preco numerico maior que zero.', 400);
  }

  // 4. Regra de negocio: o estoque nao pode ser negativo (>= 0)
  if (isNaN(estoqueNum) || estoqueNum < 0) {
    throw criarErro('O estoque deve ser um numero maior ou igual a zero.', 400);
  }

  // Retorna o objeto pronto e normalizado para o repositorio gravar no PostgreSQL
  return {
    nome: String(nome).trim(),
    categoria: String(categoria).trim(),
    preco: precoNum,
    estoque: estoqueNum,
  };
}

/**
 * PASSO 1: Retorna todos os produtos cadastrados.
 */
async function listarProdutos() {
  return produtoRepository.listarTodos();
}

/**
 * PASSO 2: Busca um produto pelo ID; se nao existir, lanca erro 404 (Not Found).
 */
async function buscarProdutoPorId(id) {
  const produto = await produtoRepository.buscarPorId(id);
  if (!produto) {
    throw criarErro('Produto nao encontrado.', 404);
  }
  return produto;
}

/**
 * PASSO 3: Valida os dados recebidos e solicita ao repositorio a criacao do produto.
 */
async function criarProduto(dados) {
  const dadosValidados = validarDadosProduto(dados);
  return produtoRepository.criar(dadosValidados);
}

/**
 * PASSO 4: Valida os novos dados e tenta atualizar o produto pelo ID.
 * Se o repositorio retornar null, significa que o ID nao existe (erro 404).
 */
async function atualizarProduto(id, dados) {
  const dadosValidados = validarDadosProduto(dados);
  const atualizado = await produtoRepository.atualizar(id, dadosValidados);

  if (!atualizado) {
    throw criarErro('Produto nao encontrado para atualizacao.', 404);
  }

  return atualizado;
}

/**
 * PASSO 5: Remove o produto pelo ID. Caso nao exista no banco, lanca erro 404.
 */
async function excluirProduto(id) {
  const removido = await produtoRepository.excluir(id);
  if (!removido) {
    throw criarErro('Produto nao encontrado para exclusao.', 404);
  }
  return removido;
}

// Exporta os casos de uso de Produto para serem acionados pelo produtoController
module.exports = {
  listarProdutos,
  buscarProdutoPorId,
  criarProduto,
  atualizarProduto,
  excluirProduto,
};
