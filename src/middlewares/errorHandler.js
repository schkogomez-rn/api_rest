// ============================================================================
// Arquivo: src/middlewares/errorHandler.js
// Camada: Middleware Global de Erros
// Objetivo: Interceptar todas as excecoes encaminhadas por next(erro) nos
//           controllers e retornar uma resposta JSON padronizada ao cliente,
//           sem expor detalhes sensiveis em erros internos (HTTP 500).
// ============================================================================

// No Express, um middleware de erro SEMPRE possui 4 parametros: (err, req, res, next).
// Mesmo que 'next' nao seja usado no corpo, mante-lo na assinatura e obrigatorio
// para o Express reconhecer esta funcao como tratadora de erros.
function errorHandler(err, req, res, next) {
  // Se o erro veio da camada Service, ele possui 'err.statusCode' (ex.: 400 ou 404).
  // Caso contrario, trata-se de uma falha inesperada e o status padrao e 500.
  const statusCode = err.statusCode || 500;

  // Para erros de negocio (com statusCode), envia a mensagem clara definida no Service.
  // Para erros 500, envia uma mensagem generica para nao vazar detalhes do banco/servidor.
  const mensagem = err.statusCode
    ? err.message
    : 'Erro interno inesperado no servidor.';

  // Registra o stack trace completo no terminal do servidor quando ocorrer erro 500
  if (statusCode === 500) {
    console.error('[Erro Interno 500]:', err);
  }

  // Devolve a resposta JSON padronizada com a chave 'erro'
  return res.status(statusCode).json({ erro: mensagem });
}

module.exports = errorHandler;
