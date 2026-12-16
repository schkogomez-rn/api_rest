// ============================================================================
// Arquivo: src/repositories/pedidoRepository.js
// Camada: Repository (Acesso a Dados)
// Objetivo: Executar consultas SQL puras na tabela 'pedidos', utilizando
//           INNER JOIN com 'produtos' para enriquecer a listagem com nome
//           e preco do produto vinculado.
// ============================================================================

const pool = require('../config/database');

/**
 * PASSO 1 (READ - Listar todos os pedidos com JOIN):
 * Faz INNER JOIN entre 'pedidos' (apelido 'p') e 'produtos' (apelido 'pr')
 * para retornar, alem dos dados do pedido, o nome e o preco do produto comprado.
 * Ordena do pedido mais recente para o mais antigo (ORDER BY p.id DESC).
 */
async function listarTodos() {
  const query = `
    SELECT
      p.id,
      p.cliente,
      p.produto_id,
      pr.nome AS produto_nome,
      pr.preco AS produto_preco,
      p.quantidade,
      p.valor_total,
      p.status,
      p.criado_em
    FROM pedidos p
    INNER JOIN produtos pr ON p.produto_id = pr.id
    ORDER BY p.id DESC
  `;
  const resultado = await pool.query(query);
  return resultado.rows;
}

/**
 * PASSO 2 (READ - Buscar pedido por ID com JOIN):
 * Retorna um pedido especifico enriquecido com os dados do produto associado.
 * Se o ID nao existir, retorna null.
 */
async function buscarPorId(id) {
  const query = `
    SELECT
      p.id,
      p.cliente,
      p.produto_id,
      pr.nome AS produto_nome,
      pr.preco AS produto_preco,
      p.quantidade,
      p.valor_total,
      p.status,
      p.criado_em
    FROM pedidos p
    INNER JOIN produtos pr ON p.produto_id = pr.id
    WHERE p.id = $1
  `;
  const resultado = await pool.query(query, [id]);
  return resultado.rows[0] || null;
}

/**
 * PASSO 3 (CREATE - Inserir novo pedido):
 * Grava o pedido ja validado e com 'valor_total' calculado pela camada Service.
 * Usa consulta parametrizada ($1..$5) para seguranca contra SQL Injection.
 */
async function create({ cliente, produto_id, quantidade, valor_total, status }) {
  const query = `
    INSERT INTO pedidos (cliente, produto_id, quantidade, valor_total, status)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING *
  `;
  const resultado = await pool.query(query, [
    cliente,
    produto_id,
    quantidade,
    valor_total,
    status,
  ]);
  return resultado.rows[0];
}

/**
 * PASSO 4 (UPDATE - Atualizar pedido existente):
 * Atualiza cliente, produto vinculado, quantidade, valor_total recalculado e status.
 * Retorna o registro atualizado ou null se o ID nao existir.
 */
async function atualizar(id, { cliente, produto_id, quantidade, valor_total, status }) {
  const query = `
    UPDATE pedidos
    SET cliente = $1, produto_id = $2, quantidade = $3, valor_total = $4, status = $5
    WHERE id = $6
    RETURNING *
  `;
  const resultado = await pool.query(query, [
    cliente,
    produto_id,
    quantidade,
    valor_total,
    status,
    id,
  ]);
  return resultado.rows[0] || null;
}

/**
 * PASSO 5 (DELETE - Excluir pedido):
 * Exclui o pedido pelo ID e retorna o registro removido (ou null se inexistente).
 */
async function excluir(id) {
  const resultado = await pool.query(
    'DELETE FROM pedidos WHERE id = $1 RETURNING *',
    [id]
  );
  return resultado.rows[0] || null;
}

// Exporta as operacoes SQL (mapeando a funcao interna 'create' para o nome 'criar')
module.exports = {
  listarTodos,
  buscarPorId,
  criar: create,
  atualizar,
  excluir,
};
