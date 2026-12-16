-- ============================================================================
-- Arquivo: banco.sql
-- Descricao: Script SQL para criar a estrutura inicial das tabelas 'produtos'
--            e 'pedidos' no banco 'postgres', alem de inserir dados de exemplo
--            (carga inicial / Seed) para facilitar os testes da API REST.
-- ============================================================================

-- PASSO 1: Limpeza das tabelas existentes (idempotencia do script)
-- Removemos primeiro 'pedidos' e depois 'produtos' porque 'pedidos' possui uma
-- chave estrangeira (FOREIGN KEY) apontando para 'produtos'. Se tentassemos
-- apagar 'produtos' antes, o PostgreSQL bloquearia por integridade referencial.
DROP TABLE IF EXISTS pedidos;
DROP TABLE IF EXISTS produtos;

-- PASSO 2: Criacao da tabela 'produtos'
-- Armazena o catalogo de itens disponiveis na loja.
CREATE TABLE produtos (
  -- SERIAL cria um numero inteiro auto-incrementavel (1, 2, 3...) e
  -- PRIMARY KEY garante que cada produto tenha um identificador unico.
  id SERIAL PRIMARY KEY,

  -- VARCHAR(120) armazena texto de ate 120 caracteres; NOT NULL torna obrigatorio.
  nome VARCHAR(120) NOT NULL,
  categoria VARCHAR(60) NOT NULL,

  -- NUMERIC(10, 2) armazena valores monetarios com precisao exata (ate 10 digitos,
  -- sendo 2 casas decimais), evitando erros de arredondamento de ponto flutuante.
  preco NUMERIC(10, 2) NOT NULL,

  -- INTEGER armazena numeros inteiros; DEFAULT 0 define 0 se nada for informado.
  estoque INTEGER NOT NULL DEFAULT 0,

  -- TIMESTAMP registra automaticamente data e hora da criacao do registro.
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- PASSO 3: Criacao da tabela 'pedidos'
-- Armazena os pedidos feitos por clientes, vinculados a um produto cadastrado.
CREATE TABLE pedidos (
  id SERIAL PRIMARY KEY,
  cliente VARCHAR(120) NOT NULL,

  -- Chave Estrangeira (FOREIGN KEY): garante que 'produto_id' exista em 'produtos(id)'.
  -- ON DELETE CASCADE faz com que, se um produto for excluido, os pedidos
  -- vinculados a ele tambem sejam removidos automaticamente sem gerar erro de FK.
  produto_id INTEGER NOT NULL REFERENCES produtos(id) ON DELETE CASCADE,

  quantidade INTEGER NOT NULL DEFAULT 1,

  -- O valor_total e calculado automaticamente na camada de servico (preco * quantidade).
  valor_total NUMERIC(10, 2) NOT NULL,

  -- Status inicial padrao do pedido e 'Pendente'.
  status VARCHAR(30) NOT NULL DEFAULT 'Pendente',

  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- PASSO 4: Carga inicial (Seed) da tabela 'produtos'
-- Insere 4 produtos de exemplo para testar as rotas GET/POST/PUT/DELETE imediatamente.
INSERT INTO produtos (nome, categoria, preco, estoque) VALUES
  ('Teclado Mecanico RGB', 'Perifericos', 249.90, 15),
  ('Mouse Sem Fio Ergonomico', 'Perifericos', 129.50, 25),
  ('Monitor 24 Polegadas Full HD', 'Monitores', 899.00, 8),
  ('Headset Gamer USB 7.1', 'Audio', 199.00, 12);

-- PASSO 5: Carga inicial (Seed) da tabela 'pedidos'
-- Referencia os IDs 1 (Teclado Mecanico RGB) e 3 (Monitor 24 Polegadas Full HD)
-- inseridos no passo anterior.
INSERT INTO pedidos (cliente, produto_id, quantidade, valor_total, status) VALUES
  ('Ana Paula Souza', 1, 2, 499.80, 'Entregue'),
  ('Carlos Eduardo Lima', 3, 1, 899.00, 'Pendente');
