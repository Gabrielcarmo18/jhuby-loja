-- 1. Criar o banco da Jhuby se ele não existir e selecioná-lo
CREATE DATABASE IF NOT EXISTS jhuby_marketplace;
USE jhuby_marketplace;

-- 2. Criar tabela de Compradores
CREATE TABLE IF NOT EXISTS compradores (
    id_comprador INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    cpf VARCHAR(14) NOT NULL UNIQUE,
    telefone VARCHAR(20),
    data_cadastro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Criar tabela de Vendedores
CREATE TABLE IF NOT EXISTS vendedores (
    id_vendedor INT AUTO_INCREMENT PRIMARY KEY,
    nome_loja VARCHAR(100) NOT NULL,
    nome_responsavel VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    cnpj_cpf VARCHAR(18) NOT NULL UNIQUE,
    telefone VARCHAR(20),
    data_cadastro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Inserir dados de teste para verificar se funcionou
INSERT INTO compradores (nome, email, cpf, telefone) VALUES 
('Pereira Silva', 'pereira@email.com', '123.245.337-44', '(11) 99999-1111');

INSERT INTO vendedores (nome_loja, nome_responsavel, email, cnpj_cpf, telefone) VALUES 
('Jhuby Oficial', 'Administrador', 'administrador@jhuby.com', '12.345.678/0002-99', '(11) 97777-3333');