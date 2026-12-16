// ============================================================================
// Arquivo: src/app.js
// Camada: Configuracao da Aplicacao Express
// Objetivo: Montar a instancia do Express com middlewares globais (CORS, JSON),
//           rotas da API, tratamento de rota inexistente (404) e errorHandler.
//           Separar 'app.js' de 'server.js' facilita testes automatizados e
//           mantem a configuracao desacoplada da porta de rede.
// ============================================================================

const express = require('express');
const cors = require('cors');

const routes = require('./routes');
const errorHandler = require('./middlewares/errorHandler');

// Cria a instancia principal da aplicacao Express
const app = express();

// PASSO 1: Habilita CORS (Cross-Origin Resource Sharing) para permitir que
// aplicativos mobile, emuladores ou front-ends em outras origens acessem a API.
app.use(cors());

// PASSO 2: Habilita o parser de JSON para que 'req.body' receba objetos JS
// automaticamente quando o cliente enviar requisicoes com Content-Type: application/json.
app.use(express.json());

// PASSO 3: Registra todas as rotas da API ('/', '/produtos', '/pedidos')
app.use(routes);

// PASSO 4: Middleware de fallback para rotas inexistentes (HTTP 404 Not Found).
// Se a requisicao nao correspondeu a nenhuma rota acima, cai aqui.
app.use((req, res) => {
  res.status(404).json({ erro: 'Rota nao encontrada na API.' });
});

// PASSO 5: Middleware global de tratamento de erros (sempre deve ser o ultimo app.use!)
app.use(errorHandler);

module.exports = app;
