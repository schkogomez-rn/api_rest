// ============================================================================
// Arquivo: src/services/pedidoService.js
// Camada: Service (Regras de Negocio e Calculos)
// Objetivo: Validar os dados do pedido, verificar se o produto informado existe
//           no banco e calcular automaticamente o 'valor_total' (preco * quantidade),
//           impedindo que o cliente envie valores manipulados na requisicao.
// ============================================================================

const pedidoRepository = require('../repositories/pedidoRepository');
const produtoRepository = require('../repositories/produtoRepository');

/**
 * Funcao auxiliar para criar erros de negocio com codigo HTTP (400, 404, etc.).
 */
function criarErro(mensagem, statusCode) {
  const erro = new Error(mensagem);
  erro.statusCode = statusCode;
  return erro;
}

/**
 * Valida o corpo da requisicao de pedido, consulta o produto real no banco
 * e calcula o valor_total no servidor (boa pratica de seguranca em Back-end).
 */
async function prepararDadosPedido({ cliente, produto_id, quantidade, status }) {
  // 1. Valida se o nome do cliente foi preenchido
  if (!cliente || !String(cliente).trim()) {
    throw criarErro('O nome do cliente e obrigatorio.', 400);
  }

  // 2. Converte produto_id e quantidade para numero
  const produtoIdNum = Number(produto_id);
  const qtdNum = Number(quantidade);

  // 3. Garante que produto_id seja um numero positivo valido
  if (isNaN(produtoIdNum) || produtoIdNum <= 0) {
    throw criarErro('Informe um produto_id valido.', 400);
  }

  // 4. Garante que a quantidade solicitada seja maior que zero
  if (isNaN(qtdNum) || qtdNum <= 0) {
    throw criarErro('A quantidade deve ser maior que zero.', 400);
  }

  // 5. Integridade de negocio: verifica no banco se o produto realmente existe
  const produto = await produtoRepository.buscarPorId(produtoIdNum);
  if (!produto) {
    throw criarErro('Produto informado nao existe.', 404);
  }

  // 6. Calculo automatico do valor_total no servidor com 2 casas decimais
  const valorTotal = Number((Number(produto.preco) * qtdNum).toFixed(2));

  // 7. Se o status nao for informado, aplica o padrao 'Pendente'
  const statusFinal =
    status && String(status).trim() ? String(status).trim() : 'Pendente';

  // Retorna tanto o produto encontrado quanto o payload pronto para persistencia
  return {
    produto,
    payload: {
      cliente: String(cliente).trim(),
      produto_id: produtoIdNum,
      quantidade: qtdNum,
      valor_total: valorTotal,
      status: statusFinal,
    },
  };
}

/**
 * PASSO 1: Lista todos os pedidos ja enriquecidos com os dados do produto (JOIN).
 */
async function listarPedidos() {
  return pedidoRepository.listarTodos();
}

/**
 * PASSO 2: Busca um pedido pelo ID; se nao existir, lanca erro 404.
 */
async function buscarPedidoPorId(id) {
  const pedido = await pedidoRepository.buscarPorId(id);
  if (!pedido) {
    throw criarErro('Pedido nao encontrado.', 404);
  }
  return pedido;
}

/**
 * PASSO 3: Valida, calcula o valor_total, grava o pedido e devolve o objeto
 * ja enriquecido com 'produto_nome' e 'produto_preco' (igual ao retorno do GET).
 */
async function criarPedido(dados) {
  const { produto, payload } = await prepararDadosPedido(dados);
  const pedidoCriado = await pedidoRepository.criar(payload);

  // Usa o operador spread (...) para manter todos os campos do pedido criado
  // e acrescentar nome e preco do produto na resposta ao cliente.
  return {
    ...pedidoCriado,
    produto_nome: produto.nome,
    produto_preco: produto.preco,
  };
}

/**
 * PASSO 4: Revalida os dados, recalcula o valor_total e atualiza o pedido no banco.
 * Se o ID do pedido nao existir, lanca erro 404.
 */
async function atualizarPedido(id, dados) {
  const { produto, payload } = await prepararDadosPedido(dados);
  const pedidoAtualizado = await pedidoRepository.atualizar(id, payload);

  if (!pedidoAtualizado) {
    throw criarErro('Pedido nao encontrado para atualizacao.', 404);
  }

  return {
    ...pedidoAtualizado,
    produto_nome: produto.nome,
    produto_preco: produto.preco,
  };
}

/**
 * PASSO 5: Remove um pedido pelo ID; se nao encontrado, lanca erro 404.
 */
async function excluirPedido(id) {
  const removido = await pedidoRepository.excluir(id);
  if (!removido) {
    throw criarErro('Pedido nao encontrado para exclusao.', 404);
  }
  return removido;
}

// Exporta os casos de uso de Pedido para o pedidoController
module.exports = {
  listarPedidos,
  buscarPedidoPorId,
  criarPedido,
  atualizarPedido,
  excluirPedido,
};
