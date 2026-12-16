// ============================================================================
// Arquivo: src/config/database.js
// Camada: Configuracao de Infraestrutura (Banco de Dados)
// Objetivo: Criar e exportar um Pool de conexoes reutilizaveis com o PostgreSQL.
// ============================================================================

// Importa a classe Pool da biblioteca 'pg' (driver oficial do PostgreSQL para Node.js).
// Um Pool mantem varias conexoes abertas e as reutiliza entre requisicoes,
// oferecendo muito mais desempenho do que abrir e fechar uma conexao por consulta.
const { Pool } = require('pg');

// Carrega as variaveis definidas no arquivo '.env' para dentro de 'process.env'.
require('dotenv').config();

// Instancia o Pool usando as variaveis de ambiente (com valores padrao de fallback
// caso alguma variavel nao tenha sido preenchida no .env).
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'BemVindo!',
  database: process.env.DB_NAME || 'postgres',
});

// Evento disparado toda vez que uma nova conexao fisica e estabelecida no Pool.
pool.on('connect', () => {
  console.log(
    '[PostgreSQL] Conexao estabelecida com o banco:',
    process.env.DB_NAME || 'postgres'
  );
});

// Evento de seguranca para capturar erros inesperados em conexoes ociosas do Pool
// e evitar que a aplicacao feche sem registrar a causa no console.
pool.on('error', (err) => {
  console.error('[PostgreSQL] Erro inesperado no cliente ocioso:', err);
});

// Exporta o pool para ser utilizado exclusivamente pela camada de Repositorios.
module.exports = pool;
