// ============================================================================
// Arquivo: src/routes/pedidoRoutes.js
// Camada: Routes (Roteamento HTTP)
// Objetivo: Mapear os verbos HTTP (GET, POST, PUT, DELETE) e os caminhos
//           relativos do recurso '/pedidos' para os metodos do pedidoController.
// ============================================================================

const express = require('express');
const pedidoController = require('../controllers/pedidoController');

// Cria um mini-roteador modular do Express (sera montado em '/pedidos' no index.js)
const router = express.Router();

// Mapeamento dos 5 endpoints RESTful de Pedidos:
router.get('/', pedidoController.listar);          // GET    /pedidos
router.get('/:id', pedidoController.buscarPorId);  // GET    /pedidos/:id
router.post('/', pedidoController.criar);          // POST   /pedidos
router.put('/:id', pedidoController.atualizar);    // PUT    /pedidos/:id
router.delete('/:id', pedidoController.excluir);   // DELETE /pedidos/:id

module.exports = router;
