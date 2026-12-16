// ============================================================================
// Arquivo: src/routes/index.js
// Camada: Routes (Agrupador Central de Rotas)
// Objetivo: Reunir todos os modulos de rotas da aplicacao em um unico roteador
//           e fornecer uma rota raiz ('/') para verificar se a API esta online.
// ============================================================================

const express = require('express');
const produtoRoutes = require('./produtoRoutes');
const pedidoRoutes = require('./pedidoRoutes');

const router = express.Router();

// Rota de verificacao de saude (Health Check): util para testar rapidamente no navegador
router.get('/', (req, res) => {
  res.json({
    mensagem: 'API Loja Mobile operando normalmente (Arquitetura em Camadas).',
    rotas: {
      produtos: '/produtos',
      pedidos: '/pedidos',
    },
  });
});

// Associa cada modulo de rotas ao seu respectivo prefixo na URL
router.use('/produtos', produtoRoutes);
router.use('/pedidos', pedidoRoutes);

module.exports = router;
