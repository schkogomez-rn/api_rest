// ============================================================================
// Arquivo: src/repositories/produtoRepository.js
// Camada: Repository (Acesso a Dados)
// Objetivo: Unica camada autorizada a executar comandos SQL na tabela 'produtos'.
//           Nao conhece HTTP (req/res) nem regras de negocio (validacoes).
// ============================================================================

// Importa o Pool de conexoes configurado em src/config/database.js
const pool = require('../config/database');

/**
 * PASSO 1 (READ - Listar todos):
 * Busca todos os produtos cadastrados em ordem crescente de ID.
 */
async function listarTodos() {
  const resultado = await pool.query('SELECT * FROM produtos ORDER BY id ASC');
  // resultado.rows contem o array de registros retornados pelo PostgreSQL
  return resultado.rows;
}

/**
 * PASSO 2 (READ - Buscar por ID):
 * Busca um unico produto pela sua chave primaria.
 * Obs.: O placeholder '$1' e uma consulta parametrizada, tecnica essencial
 * para prevenir ataques de SQL Injection.
 */
async function buscarPorId(id) {
  const resultado = await pool.query('SELECT * FROM produtos WHERE id = $1', [id]);
  // Se nao houver registro, retorna null para que a camada Service trate como 404
  return resultado.rows[0] || null;
}

/**
 * PASSO 3 (CREATE - Inserir novo produto):
 * Insere um registro na tabela 'produtos' usando parametros posicionais ($1..$4).
 * A clausula 'RETURNING *' faz o PostgreSQL devolver o registro ja com o 'id'
 * e o 'criado_em' gerados automaticamente.
 */
async function criar({ nome, categoria, preco, estoque }) {
  const query = `
    INSERT INTO produtos (nome, categoria, preco, estoque)
    VALUES ($1, $2, $3, $4)
    RETURNING *
  `;
  const resultado = await pool.query(query, [nome, categoria, preco, estoque]);
  return resultado.rows[0];
}

/**
 * PASSO 4 (UPDATE - Atualizar produto existente):
 * Atualiza todos os campos editaveis de um produto filtrando pelo seu 'id'.
 * Retorna o registro atualizado ou null caso o ID nao exista na tabela.
 */
async function atualizar(id, { nome, categoria, preco, estoque }) {
  const query = `
    UPDATE produtos
    SET nome = $1, categoria = $2, preco = $3, estoque = $4
    WHERE id = $5
    RETURNING *
  `;
  const resultado = await pool.query(query, [nome, categoria, preco, estoque, id]);
  return resultado.rows[0] || null;
}

/**
 * PASSO 5 (DELETE - Excluir produto):
 * Remove o produto pelo ID e devolve o registro removido atraves de 'RETURNING *'.
 * Caso o ID nao exista, devolve null.
 */
async function excluir(id) {
  const resultado = await pool.query(
    'DELETE FROM produtos WHERE id = $1 RETURNING *',
    [id]
  );
  return resultado.rows[0] || null;
}

// Exporta as operacoes CRUD puras para serem consumidas pela camada Service
module.exports = {
  listarTodos,
  buscarPorId,
  criar,
  atualizar,
  excluir,
};
