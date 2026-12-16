# API REST — Loja Mobile (Node.js, Express e PostgreSQL)

API RESTful construída em **arquitetura em camadas** com **Node.js**, **Express** e **PostgreSQL** para gerenciamento de **Produtos** e **Pedidos**, preparada para ser consumida por clientes HTTP (Thunder Client, Postman, navegador) e aplicativos mobile (React Native / Emulador Android).

---

## 1. Arquitetura em Camadas

Cada camada do projeto possui uma responsabilidade bem definida:

```text
Cliente HTTP (App Mobile / Thunder Client / Postman)
   └──► Routes       (define o verbo HTTP e o caminho da URL)
   └──► Controllers  (lê req.params / req.body e devolve status HTTP + JSON)
   └──► Services     (valida entradas, aplica regras de negócio e calcula totais)
   └──► Repositories (executa exclusivamente os comandos SQL no PostgreSQL)
   └──► ErrorHandler (centraliza exceções e padroniza as respostas de erro)
```

### Estrutura de Pastas

```text
api_rest/
├── .env                          # Credenciais locais (não versionado no Git)
├── .env.example                  # Modelo das variáveis de ambiente
├── .gitignore                    # Arquivos ignorados pelo Git
├── banco.sql                     # Script de criação das tabelas e carga inicial (seed)
├── package.json                  # Dependências e scripts de execução
├── README.md                     # Este guia de uso
└── src/
    ├── config/
    │   └── database.js           # Pool de conexões com o PostgreSQL
    ├── repositories/
    │   ├── produtoRepository.js  # SQL puro da tabela produtos
    │   └── pedidoRepository.js   # SQL puro da tabela pedidos (com INNER JOIN)
    ├── services/
    │   ├── produtoService.js     # Regras de negócio e validações de Produtos
    │   └── pedidoService.js      # Validações e cálculo automático de valor_total
    ├── controllers/
    │   ├── produtoController.js  # Tratamento HTTP de /produtos
    │   └── pedidoController.js   # Tratamento HTTP de /pedidos
    ├── routes/
    │   ├── produtoRoutes.js      # Endpoints de /produtos
    │   ├── pedidoRoutes.js       # Endpoints de /pedidos
    │   └── index.js              # Agrupador central de rotas e rota raiz (/)
    ├── middlewares/
    │   └── errorHandler.js       # Middleware global de tratamento de erros
    ├── app.js                    # Configuração do Express (CORS, JSON, rotas, erros)
    └── server.js                 # Ponto de entrada que inicia o servidor HTTP
```

---

## 2. Pré-requisitos

Antes de executar a API, certifique-se de ter instalado:

- **Node.js** (versão 18 ou superior — recomendado v22+ para suporte nativo a `node --watch`)
- **PostgreSQL** em execução na máquina local (porta padrão `5432`)
- **pgAdmin 4** ou terminal `psql` (para executar o script `banco.sql`, caso precise recriar o banco)
- **Thunder Client** (extensão do VS Code) ou **Postman** para testar as requisições

---

## 3. Instalação e Configuração

### Passo 1: Instalar as dependências

No terminal, dentro da pasta do projeto, execute:

```bash
npm install
```

### Passo 2: Configurar as variáveis de ambiente (`.env`)

Caso o arquivo `.env` ainda não exista, copie o modelo `.env.example` para `.env` na raiz do projeto e ajuste as credenciais do seu PostgreSQL:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=BemVindo!
DB_NAME=postgres
```

### Passo 3: Criar as tabelas e dados iniciais (`banco.sql`)

Abra o **pgAdmin 4** (ou `psql`), conecte-se ao banco configurado em `DB_NAME` (padrão `postgres`) e execute o conteúdo do arquivo `banco.sql`.

Ele criará:
- Tabela **`produtos`** com 4 produtos iniciais.
- Tabela **`pedidos`** vinculada a `produtos(id)` via chave estrangeira (`ON DELETE CASCADE`), com 2 pedidos iniciais.

> **Atenção:** o script `banco.sql` inicia com `DROP TABLE IF EXISTS pedidos` e `DROP TABLE IF EXISTS produtos`, portanto reinicia os dados dessas tabelas sempre que executado.

---

## 4. Como Executar a API

### Modo Desenvolvimento (reinicia automaticamente ao salvar arquivos)

```bash
npm run dev
```

### Modo Padrão

```bash
npm start
```

Quando o servidor subir com sucesso, o terminal exibirá:

```text
Servidor rodando em http://localhost:3000 (Emulador: http://10.0.2.2:3000)
```

### Endereços de Acesso

| Ambiente | URL Base |
| :--- | :--- |
| Navegador / Thunder Client / Postman (Windows) | `http://localhost:3000` |
| App Mobile rodando no Emulador Android | `http://10.0.2.2:3000` |

---

## 5. Documentação dos Endpoints

Todas as requisições que enviam corpo (`POST` e `PUT`) devem usar o cabeçalho:

```text
Content-Type: application/json
```

### Verificação de Status (Health Check)

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/` | Confirma que a API está online e lista os recursos disponíveis |

**Exemplo de resposta (`200 OK`):**
```json
{
  "mensagem": "API Loja Mobile operando normalmente (Arquitetura em Camadas).",
  "rotas": {
    "produtos": "/produtos",
    "pedidos": "/pedidos"
  }
}
```

---

### Recurso: Produtos (`/produtos`)

| Método | Rota | Descrição | Status de Sucesso |
| :--- | :--- | :--- | :--- |
| `GET` | `/produtos` | Lista todos os produtos em ordem crescente de ID | `200 OK` |
| `GET` | `/produtos/:id` | Busca um produto específico pelo ID | `200 OK` |
| `POST` | `/produtos` | Cadastra um novo produto | `201 Created` |
| `PUT` | `/produtos/:id` | Atualiza todos os dados de um produto existente | `200 OK` |
| `DELETE` | `/produtos/:id` | Remove um produto pelo ID | `200 OK` |

#### Regras de validação de Produtos
- `nome` e `categoria` são obrigatórios e não podem estar vazios.
- `preco` deve ser numérico e **maior que zero**.
- `estoque` é opcional (padrão `0`) e deve ser **maior ou igual a zero**.

#### Exemplo — Criar Produto (`POST /produtos`)

**Body (JSON):**
```json
{
  "nome": "Webcam Full HD 1080p",
  "categoria": "Perifericos",
  "preco": 210.00,
  "estoque": 10
}
```

#### Exemplo — Atualizar Produto (`PUT /produtos/1`)

**Body (JSON):**
```json
{
  "nome": "Teclado Mecanico RGB Switch Blue",
  "categoria": "Perifericos",
  "preco": 269.90,
  "estoque": 20
}
```

#### Exemplo — Excluir Produto (`DELETE /produtos/1`)

**Resposta (`200 OK`):**
```json
{
  "mensagem": "Produto removido com sucesso.",
  "produto": {
    "id": 1,
    "nome": "Teclado Mecanico RGB",
    "categoria": "Perifericos",
    "preco": "249.90",
    "estoque": 15,
    "criado_em": "2026-12-14T13:45:00.000Z"
  }
}
```

---

### Recurso: Pedidos (`/pedidos`)

| Método | Rota | Descrição | Status de Sucesso |
| :--- | :--- | :--- | :--- |
| `GET` | `/pedidos` | Lista todos os pedidos (do mais recente para o mais antigo) com `produto_nome` e `produto_preco` | `200 OK` |
| `GET` | `/pedidos/:id` | Busca um pedido específico pelo ID com os dados do produto | `200 OK` |
| `POST` | `/pedidos` | Cria um novo pedido calculando `valor_total` automaticamente | `201 Created` |
| `PUT` | `/pedidos/:id` | Atualiza o pedido e recalcula `valor_total` automaticamente | `200 OK` |
| `DELETE` | `/pedidos/:id` | Remove um pedido pelo ID | `200 OK` |

#### Regras de negócio de Pedidos
- `cliente` é obrigatório.
- `produto_id` deve ser um número positivo correspondente a um produto cadastrado no banco.
- `quantidade` deve ser um número **maior que zero**.
- `valor_total` **não precisa ser enviado**: é calculado automaticamente no servidor (`preco_do_produto * quantidade`).
- `status` é opcional; se omitido, assume `'Pendente'`.

#### Exemplo — Criar Pedido (`POST /pedidos`)

**Body (JSON):**
```json
{
  "cliente": "Fernanda Lima",
  "produto_id": 3,
  "quantidade": 2,
  "status": "Em Preparo"
}
```

**Resposta (`201 Created`):**
```json
{
  "id": 3,
  "cliente": "Fernanda Lima",
  "produto_id": 3,
  "quantidade": 2,
  "valor_total": "1798.00",
  "status": "Em Preparo",
  "criado_em": "2026-12-14T13:50:00.000Z",
  "produto_nome": "Monitor 24 Polegadas Full HD",
  "produto_preco": "899.00"
}
```

---

## 6. Padronização de Erros HTTP

Qualquer erro de validação, registro não encontrado ou falha inesperada é tratado por `src/middlewares/errorHandler.js` e devolvido no formato `{ "erro": "..." }`:

| Status HTTP | Significado | Exemplos de Mensagem |
| :--- | :--- | :--- |
| `400 Bad Request` | Dados inválidos enviados pelo cliente | `"Nome e categoria sao obrigatorios."`, `"A quantidade deve ser maior que zero."` |
| `404 Not Found` | Registro ou rota não encontrada | `"Produto nao encontrado."`, `"Produto informado nao existe."`, `"Rota nao encontrada na API."` |
| `500 Internal Server Error` | Falha inesperada no servidor ou banco | `"Erro interno inesperado no servidor."` (detalhes registrados no terminal) |

---

## 7. Solução de Problemas Comuns

- **`EADDRINUSE: address already in use :::3000`**: já existe outro processo usando a porta `3000`. Feche o terminal anterior onde a API está rodando ou altere `PORT` no arquivo `.env`.
- **`password authentication failed for user "postgres"`**: ajuste o valor de `DB_PASSWORD` no arquivo `.env` para a senha configurada no seu PostgreSQL local.
- **`relation "produtos" does not exist`**: o script `banco.sql` ainda não foi executado no banco definido em `DB_NAME`.
- **Emulador Android não conecta em `localhost:3000`**: dentro do Emulador Android, `localhost` aponta para o próprio celular virtual; utilize sempre `http://10.0.2.2:3000`.
