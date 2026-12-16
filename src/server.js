// ============================================================================
// Arquivo: src/server.js
// Camada: Ponto de Entrada (Bootstrap do Servidor)
// Objetivo: Carregar as variaveis de ambiente, importar o 'app' configurado
//           e iniciar a escuta HTTP na porta definida (padrao 3000).
// ============================================================================

// Carrega as variaveis do arquivo .env (como PORT) antes de iniciar o servidor
require('dotenv').config();

// Importa a instancia do Express ja configurada em src/app.js
const app = require('./app');

// Define a porta de escuta a partir do .env ou utiliza 3000 como padrao
const PORT = Number(process.env.PORT) || 3000;

// Inicia o servidor HTTP vinculando ao endereco '0.0.0.0' (todas as interfaces de rede).
// Isso permite conexoes tanto pelo navegador local (http://localhost:3000) quanto
// pelo Emulador Android, que acessa o host Windows via http://10.0.2.2:3000.
app.listen(PORT, '0.0.0.0', () => {
  console.log(
    `Servidor rodando em http://localhost:${PORT} (Emulador: http://10.0.2.2:${PORT})`
  );
});
