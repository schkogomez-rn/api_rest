// ============================================================================
// Arquivo: src/routes/produtoRoutes.js
// Camada: Routes (Roteamento HTTP)
// Objetivo: Mapear os verbos HTTP (GET, POST, PUT, DELETE) e os caminhos
//           relativos do recurso '/produtos' para os metodos do produtoController.
// ============================================================================

const express = require('express');
const produtoController = require('../controllers/produtoController');

// Cria um mini-roteador modular do Express (sera montado em '/produtos' no index.js)
const router = express.Router();

// Mapeamento dos 5 endpoints RESTful de Produtos:
router.get('/', produtoController.listar);          // GET    /produtos
router.get('/:id', produtoController.buscarPorId);  // GET    /produtos/:id
router.post('/', produtoController.criar);          // POST   /produtos
router.put('/:id', produtoController.atualizar);    // PUT    /produtos/:id
router.delete('/:id', produtoController.excluir);   // DELETE /produtos/:id

module.exports = router;
