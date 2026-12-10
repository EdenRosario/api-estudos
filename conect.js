import { PGlite } from '@electric-sql/pglite';

const sql = await PGlite.create();

// Criando a tabela de clientes
await sql.exec(`
    CREATE TABLE IF NOT EXISTS clientes (
        clientes_id SERIAL PRIMARY KEY,
        clientes_nome VARCHAR(150) NOT NULL,
        clientes_email VARCHAR(150) NOT NULL UNIQUE,
        clientes_senha VARCHAR(255) NOT NULL,
        clientes_nascimento DATE,
        clientes_sexo VARCHAR(30),
        clientes_peso NUMERIC(6,2),
        clientes_altura NUMERIC(5,2),
        clientes_nacionalidade VARCHAR(100)
    );
`);

console.log("Banco de dados em memória inicializado!");
//Tabela de administradores
await sql.exec(`
CREATE TABLE IF NOT EXISTS admins (
    admin_id SERIAL PRIMARY KEY,
    admin_nome VARCHAR(150) NOT NULL,
    admin_email VARCHAR(150) NOT NULL UNIQUE,
    admin_senha VARCHAR(255) NOT NULL
);
`);

console.log("Tabela de admins criada")
//Tabela de tokens
await sql.exec(`
CREATE TABLE IF NOT EXISTS tokens (
    token_id SERIAL PRIMARY KEY,
    token_hash VARCHAR(255) NOT NULL UNIQUE,

    tipo VARCHAR(20) NOT NULL
        CHECK (tipo IN ('cliente', 'admin')),

    cliente_id INTEGER REFERENCES clientes(clientes_id),
    admin_id INTEGER REFERENCES admins(admin_id),

    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expira_em TIMESTAMP NOT NULL,
    revogado_em TIMESTAMP DEFAULT NULL,

    CHECK (
        (tipo = 'cliente' AND cliente_id IS NOT NULL AND admin_id IS NULL)
        OR
        (tipo = 'admin' AND admin_id IS NOT NULL AND cliente_id IS NULL)
    )
);
`);
console.log("tabela de tokens criada")
export default sql;